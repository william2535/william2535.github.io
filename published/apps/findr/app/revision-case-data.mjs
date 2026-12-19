const E=(id,label,lines)=>({id,label,lines});
const S=(title,evidence,task,model,checks,refs)=>({title,evidence,task,model,checks,refs});
export const caseFiles={
 standards:{
 title:'Case file: Canal Mill handover',
 brief:'A former mill in England now contains workshops, offices and separate flats. The client wants an all-systems handover. You can verify only the records supplied below. Your job is to distinguish what passed, what failed and what needs work before anyone relies on it.',
 exhibits:[
 E('A','Design pack',['The fictional extension is a 2026 non-domestic fire alarm project. The new drawing cites BS 5839-1:2017.','Design sheet: workshop East is Zone 02; West is Zone 03. New lobby schedule puts the West manual call point in Zone 03. The diagram by the panel shows a single ground-floor zone.','There are separately specified domestic alarms within flats and a fire-service evacuation alert system. The status of either is not included in this visit.']),
 E('B','Fire and voice test record',['10:04 · West MCP. Panel text: West lobby, Zone 03.','10:04 · Cause-and-effect schedule requires FD-12 to release and close. Output indicated; leaf stopped ajar.','Reception reports hearing the voice message. Workshop East was a separate scheduled witness point and was not checked. Refuge R01 call light worked; two-way speech was not tried.']),
 E('C','Lighting and electrical evidence',['Stair E04 illuminated on functional test. No duration or measured-lighting evidence supplied for the agreed acceptance checks.','The new distribution work was documented on an Amendment 3 template. No agreed departure or later evidence was supplied.']),
 E('D','Security and surveillance evidence',['ARC report identifies a single received intruder test event, matching the panel event time and ID. The agreed two-event confirmation scenario was not run.','Gate 2 requires usable recordings of moving vehicles after dark. Only a clear midday live view was seen. The client asks to keep footage forever because it “might come in handy”.']),
 E('E','Suppression and sign-off',['A simulated sprinkler input produced the expected “Sprinkler East” indication. No actual waterflow or suppression contractor record was supplied.','A portable extinguisher sheet lists locations but does not show service evidence.','Client’s draft handover says “all systems verified”; a contractor cites draft BS 9996 as a final requirement.']),
 ],
 stages:[
 S('Establish the design and legal basis',['A'],'Write a short note setting the basis for the extension and distinguishing the three fire-related systems.',
 'The 2017 reference on the extension drawing needs resolution against BS 5839-1:2025 and the approved project basis. Preserve earlier records as historical evidence. The in-flat domestic systems and the fire-service evacuation alert system have separate purposes and references; they are outside the witnessed scope. Check duties for the premises and nation separately from the technical codes.',
 ['Recorded the current non-domestic reference and the drawing discrepancy without rewriting historic records.','Separated domestic alarms from fire-service evacuation alerts.','Identified who should resolve the design basis and what remains out of scope.'],['law','fire','home','flats']),
 S('Reconcile zoning and classify the results',['A','B'],'State what the call-point test established and whether the plan and door can be accepted.',
 'The witnessed West MCP displayed West lobby, Zone 03, consistent with the schedule for that device. The ground-floor plan still contradicts the documented zoning and needs reconciliation against verified records. The door output and movement were observed, but FD-12 did not close, so the scheduled end-to-end action failed. Notify the responsible site party under the agreed procedure and record rectification and retest ownership.',
 ['Separated observed alarm indication from the unresolved diagram.','Recorded the failed physical door outcome, not a pass on relay indication.','Provided a clear owner or route for immediate escalation and retest.'],['fire','fireChanges','doors']),
 S('Separate voice alarm from refuge communication',['B'],'Write one line for each system: what happened, missing evidence and next check.',
 'Voice alarm: reception message audible; Workshop East witness point not checked. Follow the approved test plan and verify the intended evidence for the outstanding area. Refuge R01: call indication observed; two-way communication not tested. Arrange an authorised communication check and keep its result separate from voice alarm.',
 ['Did not generalise reception to all required voice alarm areas.','Did not confuse a refuge indication with two-way communication.','Recorded the outstanding check for each system separately.'],['voice','evc']),
 S('Record lighting and wiring evidence',['C'],'Write a scope-qualified result rather than signing off all electrical work.',
 'Function: E04 lit. Duration and specified lighting performance: not evidenced. Record both separately and refer for the agreed checks. Flag the new electrical work paperwork citing the older wiring edition: check BS 7671:2018+A4:2026 and the project basis with the authorised electrical lead, rather than assuming the paperwork alone proves a technical failure or quietly altering it.',
 ['Separated function, duration and measured performance.','Flagged the current wiring edition and document discrepancy.','Did not mark unperformed tests as failed or passed.'],['light','lux','escape','iet']),
 S('Verify security and CCTV against the brief',['D'],'Draft the partial acceptance and the privacy follow-up.',
 'Panel and ARC records establish receipt of one identified test event. The required confirmation sequence was not run, so it remains unverified. The daytime live view does not meet the evidence requirement for useful moving-vehicle recordings after dark. Arrange authorised representative playback. Retention must be justified by the real purpose and considered with the responsible organisation; a speculative indefinite period is not a default answer.',
 ['Separated one ARC event receipt from untested confirmation.','Proposed a representative after-dark playback check.','Identified retention as a separate justified data-handling decision.'],['confirm','transmission','arc','cctv','ico']),
 S('Limit claims about suppression and extinguishers',['E'],'Say exactly what can be recorded and what stops you making a maintenance claim.',
 'The simulated alarm input led to the expected indication. It did not prove waterflow, coverage or suppression performance. Request the relevant suppression records separately. The extinguisher location sheet supports an inventory or location check, not proof of commissioning or maintenance. Selection/positioning and servicing use separate parts of BS 5306.',
 ['Named that the stimulus was simulated.','Did not certify suppression from an alarm-side test.','Distinguished extinguisher positioning evidence from service evidence.'],['sprinkler','residential','position','service']),
 S('Produce a defendable handover',['A','B','C','D','E'],'Summarise the top unresolved items, assign next actions and respond to the draft-standard claim.',
 'Do not sign “all systems verified”. Escalate FD-12 as a failed action; mark the zone plan discrepancy for reconciliation; list the missing voice, refuge, lighting, confirmation, CCTV and suppression evidence by owner. Record the status of restoration separately where known. BS 9996 is a draft at the course check date, not a published requirement; keep the agreed project basis and published references distinct.',
 ['Prioritised an observed life-safety failure without hiding other gaps.','Distinguished failed, unverified and outside scope, with next actions.','Did not cite the draft as an issued standard.'],['fire','doors','draft','draftFia'])
 ]
 },
 ssaib:{
 title:'Case file: Moorfield Trade Centre takeover',
 brief:'The owner wants monitored intrusion protection, usable loading-bay recordings and staff access at a refurbished site. The broker asks if police response is active. Review the fictional tender and test pack before handover.',
 exhibits:[
 E('A','Supplier and installation records',['The named supplier’s current SSAIB schedule covers intruder and access only. The quotation also names that firm for VSS.','Draft handover pack has no installation-specific customer certificate; some technical commissioning sheets are still open.']),
 E('B','Local and remote readings',['Panel: one recorded test event. ARC: one matching event received.','No result is shown for the agreed confirmation sequence; no current URN or police response status is evidenced.']),
 E('C','Loading-bay video',['Brief: usable playback and exports of moving subjects at dusk. Evidence: clear daylight live view only.','Microphone enabled. No documented purpose, retention or access decision supplied.']),
 E('D','Staff door and repeated errors',['Approved strategy: staff door to release on the agreed fire event. Normal credentials worked. The witnessed physical release did not occur.','Three previous handover packs use identical blanket “all passed” wording. No evidence is supplied that their individual site outcomes match those words.']),
 ],
 stages:[
 S('Verify scope and customer evidence',['A'],'Write a procurement note distinguishing organisational scope from records on this installation.',
 'Intruder and access scope are evidenced for the named organisation. VSS scope is not evidenced and needs verifying for the actual provider. Obtain the applicable job-specific customer certificate and underlying handover/test records separately from the organisation’s schedule.',
 ['Identified the named organisation and checked scope per discipline.','Flagged VSS as unverified instead of covered by the logo.','Separated customer installation evidence from organisation certification.'],['directory','schemes','faq','video']),
 S('Trace monitoring before discussing police response',['B'],'Identify what the test proves and what you can tell the broker.',
 'The local test event and matching ARC receipt are evidenced. The confirmation sequence is not proven by one receipt. Do not claim active police response without authorised verification of the applicable force arrangements, current URN and response status.',
 ['Kept local event and ARC receipt distinct from confirmation.','Did not claim police response on the basis of ARC receipt.','Named the relevant force arrangements and URN/status check.'],['intruder','business','arc','police']),
 S('Design a video acceptance check',['C'],'Specify the evidence to request and how to address the microphone and handling settings.',
 'Test authorised representative moving targets at dusk, checking actual playback and the agreed export. Until then, mark the night requirement unverified. Refer enabled audio, purpose, retention and access controls to the responsible controller. A working microphone or recorder does not establish justified use.',
 ['Specified representative recorded playback and export.','Left the night requirement unverified rather than passed.','Referred audio, access and retention to the responsible data controller.'],['video','ico']),
 S('Write a physical door test result',['D'],'Give an acceptance line plus a follow-up without directing an unauthorised override.',
 'Normal valid credential function was observed. The specified fire-linked physical release failed end to end. Notify the responsible site party under the agreed procedure, document the restriction or interim arrangements they agree, and arrange rectification and retest through authorised parties.',
 ['Recorded ordinary access separately.','Recorded the witnessed failure of the linked physical action.','Escalated and specified rectification/retest rather than an override.'],['access','fire']),
 S('Close the audit finding properly',['A','B','C','D'],'Write separate immediate correction and recurrence-prevention actions.',
 'Review the affected files and correct them from reliable job evidence; leave missing evidence clearly marked and arrange further work where needed. Change the controlled template so expected outcome, observed outcome and status cannot collapse into one blanket pass. Assign an owner and sample recent packs after the change to check whether it worked.',
 ['Reviewed the affected jobs and did not backfill guessed evidence.','Named a process change and an owner.','Included a follow-up sample to check effectiveness.'],['faq','schemes'])
 ]
 }
};
caseFiles.bafe={
 title:'Case file: Harbour House extension',
 brief:'A serviced office added a training suite and changed a door interface. Before accepting the extension, the client asks you to reconcile conflicting evidence from three providers. Write what the record proves, what it cannot prove, and who needs to act.',
 exhibits:[
 E('A','Quote and certification scope',['Fenwick Fire is contracted for Design and Commissioning/Handover; its current SP203-1 listing shows those modules. Brace Electrics fitted the wiring as Fenwick’s subcontractor. North Quay Services holds SP203-1 Maintenance and will take over after handover.']),
 E('B','Disputed installation record',['Brace provides a current electrical contractor certificate renewed after the installation date; no dated scope evidence for the installation period was supplied.','The signed job record and current certificate use different legal entity names. Brace says this was a trading name change; there is no supporting record.']),
 E('C','Disputed witness notes',['Cause-and-effect drawing R3 says the agreed input should release held-open FD12 so that it closes, and should signal to the monitoring centre.','10:12 · panel logged the input and indicated the output. Witness saw FD12 release but stop ajar. No matching remote receipt was supplied. A later email says “relay clicked; door and monitoring pass”.']),
 E('D','Proposed handover pack',['As-fitted device list; zone drawing R1 that omits the new area; partial commissioning notes; generic installation form with a BAFE logo but no traceable scheme certificate number.','The client asks whether a service visit next week will make this paperwork sufficient.']),
 E('E','Maintenance takeover',['North Quay needs the approved drawings, zones and interfaces plus outstanding actions. No named action owner for FD12 or remote verification.','The client proposes blanket replacement of covers on all existing call points before signing the maintenance contract.'])
 ],
 stages:[
 S('Allocate responsibility before signing',['A'],'Draw a four-line map for Design, Installation, Commissioning/Handover and Maintenance. Identify which check is open.',
 'Fenwick’s Design and Commissioning/Handover roles have the corresponding scope. Brace did electrical installation as a subcontractor; the specific arrangement needs checking under the current scheme. North Quay is taking Maintenance after handover. Its scope does not stand in for missing evidence for work performed in the earlier stages.',
 ['Separated the four activities.','Identified the subcontract arrangement as a separate scope check.','Did not extend North Quay’s maintenance scope to previous work.'],['scheme','scope','verify','subcontract']),
 S('Resolve disputed subcontract scope',['A','B'],'Say what the renewed certificate establishes, what it cannot establish, and what you would ask for.',
 'It supports assessment of the entity, scope and dates shown; it does not prove who was covered when the work occurred. The name mismatch is a question to resolve, not evidence of noncompliance on its own. Request dated evidence for the work period, evidence connecting or explaining the legal names, and confirmation of the applicable subcontract conditions via the proper certification body route. Record the claim as unverified pending that evidence.',
 ['Asked for historical scope and entity evidence, not just a current PDF.','Did not assume two names either prove or disprove conformity.','Identified the certification body route and kept the claim unverified.'],['scheme','verify','bodies','subcontract']),
 S('Resolve conflicting test reports',['C'],'Write separate lines for the panel, the door and remote receipt. Classify each.',
 'Panel: input and output indication observed against R3. FD12: released, required final closed state not achieved; failed physical action. Remote receipt: no matched evidence; not verified, not an established transmission failure. Keep the witness record and contrary email; arrange an authorised repeat or missing evidence through the relevant parties.',
 ['Recorded panel evidence without extending it downstream.','Classified the door as failed and preserved the witness record.','Classified remote receipt as unverified, with a next action.'],['scheme','scope','update']),
 S('Review the certificate claim',['B','C','D'],'Decide what to retain, which claims to withhold and where to verify the issue route.',
 'Retain the as-fitted list and actual signed evidence. Correct the zone drawing through the approved route. Keep organisation scope, British Standard job evidence and the scheme job certificate separate. A logo does not turn the generic installation form into a traceable BAFE Certificate of Compliance. Check Clause 16, the current scheme and the certification-body process for this split delivery. Withhold unconditional acceptance while genuine gaps remain.',
 ['Retained evidence without accepting an inaccurate zone drawing.','Distinguished the three types of record.','Used the applicable split-delivery scheme route and withheld blanket acceptance.'],['scheme','verify','update','subcontract']),
 S('Write the maintenance handover',['C','D','E'],'Draft a short note with known limitations, named actions to assign, and a response to the proposed retrofit.',
 'Pass the current approved records or state what is missing. List the FD12 defect separately from unverified receipt, escalate by the agreed route and have site parties allocate rectification, authorised interim arrangements and retest ownership. The maintenance visit does not clear missing commissioning records. Review call-point cover needs for the site and work scope; do not impose a blanket retrofit solely because the standard changed.',
 ['Specified what records and scope the maintainer needs.','Escalated the failure and recorded a separate remote follow-up.','Did not use maintenance as a substitute for commissioning or impose a blanket retrofit.'],['scheme','scope','verify','retrofit'])
 ]
};
