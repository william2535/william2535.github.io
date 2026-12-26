// All comparisons come from the guided example. The assessed route is never
// sampled, and a prediction can never award XP or change a panel.
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const role=s=>['Closed','Customer','Engineer'][Number(s.role.slice(-1))-1];
const lamps=v=>v.indicators.filter(l=>l.active).map(l=>l.label);
const time=v=>v.lines.join(' ').match(/\d\d:\d\d:\d\d/)?.[0];
const labelKey='device:1:18';
const master=s=>s.masterOff?'Isolated':'Normal';
const sectors=s=>s.sectorOff.join(', ')||'None';

export const predictions=[
 [
  {
   frames:[0,1],area:'brand',title:'A key to the cabinet',
   prompt:'I’m opening the outer door in FINDR. Which part of this view will change?',
   options:['The access level','The supply indication'],correct:0,
   cue:'Compare the role buttons below the cabinet with the green lamp above the display.',
   why:'The controls are now within reach at customer level. The Power lamp stayed on throughout.',
   read:(s,v)=>[['Access','L'+s.role.slice(-1)+' · '+role(s)],['Lights on',lamps(v).join(', ')]]
  },{
   frames:[2,3],area:'functions',title:'Same key, new job',
   prompt:'I’m choosing Test/Eng. Keep an eye on F1. Will it still say Control?',
   options:['Yes, F1 keeps that job','No, its prompt will change'],correct:1,
   cue:'The plastic key is fixed in place. The words above it belong to the page.',
   why:'F1 now offers Disp Test. Make a habit of reading the prompt again each time the menu changes.',
   read:(s,v)=>[['Menu',v.title],['F1',v.softKeys[0]]]
  }
 ],[
  {
   frames:[1,2],area:'lcd',title:'Which time stays put?',
   prompt:'In this drill replay I’ll scroll to the third report. What happens to the first time at the top?',
   options:['It changes to the third time','It stays at 10:21:03'],correct:1,
   cue:'Read the first two lines as a pair. Watch the last line separately.',
   why:'The first call point keeps its place. We scrolled the later reports underneath it, so you can still see where this drill began.',
   read:(s,v)=>[['First fire',time(v)],['Lower report',v.lines.at(-1).replace(/^Time /,'')]]
  },{
   frames:[9,10],area:'indicators',title:'Leaving a report',
   prompt:'This is a replay of a drill. When I quit the detail page, what will the Fire lamp do?',
   options:['Stay lit','Go out'],correct:0,
   cue:'Watch the red indication separately from the heading on the display.',
   why:'Quit changes the page we’re reading. The same reports are still present on the simulated site.',
   read:(s,v)=>[['Display',v.title],['Fire lamp',lamps(v).includes('Fire')?'On':'Off']]
  }
 ],[
  {
   frames:[2,3],area:'labels',title:'The hidden page',
   prompt:'There’s no Label option on this Info page. What will the <etc> key do?',
   options:['Show more Info choices','Return to the home screen'],correct:0,
   cue:'Watch the heading and the word above F2 together.',
   why:'Info stays at the top while F2 changes from Historic to Label. That’s a second page of the same menu.',
   read:(s,v)=>[['Heading',v.title],['F2',v.softKeys[1]]]
  },{
   frames:[21,22],area:'lcd',title:'A second number',
   prompt:'Line 2 is in the box. Read the prompt above F2. Which number will the panel ask for next?',
   options:['The loop','The device'],correct:1,
   cue:'The field shows what we’ve entered. The prompt tells us which field comes next.',
   why:'We have the line, so Device is next. Look again at F2. It’s already offering the next field, Loop.',
   read:(s,v)=>[['Entry',v.lines[0]],['F2',v.softKeys[1]]]
  }
 ],[
  {
   frames:[8,9],area:'labels',title:'Name the right thing',
   prompt:'I can see Zone, Local and Custom. I want a device. Will turning the page change any label?',
   options:['Yes, it edits the zone','No, it changes the choices'],correct:1,
   cue:'Look at the heading. We’re still choosing the kind of label to work with.',
   why:'F3 changes to Device. No point has been selected and there’s no draft yet. We’ve only moved between categories.',
   read:(s,v)=>[['F3',v.softKeys[2]],['Draft',s.labelDraft||'None']]
  },{
   frames:[20,21],area:'lcd',title:'Where did BAY4 go?',
   prompt:'I’m accepting the new draft with Enter. Which copy will have changed when the editor closes?',
   options:['The working label only','Both working and saved labels'],correct:0,
   cue:'The editor and the saved copy are separate. Watch the two rows below.',
   why:'The working copy now says BAY4. If I only looked at the directory I could miss that the saved copy hasn’t changed yet.',
   read:s=>[['Working',s.labels[labelKey]||'Original'],['Saved',s.savedLabels[labelKey]||'Original']]
  }
 ],[
  {
   frames:[13,14],area:'state',title:'A response on the bench',
   prompt:'Zone 2 is already on test in this exercise. What will change when I trigger the fictional detector?',
   options:['The zone leaves test','The tested list gains a zone'],correct:1,
   cue:'On test tells us what’s selected. Tested tells us where the exercise recorded a response.',
   why:'Zone 2 now appears on both lines. A response has been recorded and the test is still running.',
   read:s=>[['On test',s.onTest.join(', ')||'None'],['Tested',s.tested.join(', ')||'None']]
  },{
   frames:[40,41],area:'state',title:'One selection at a time',
   prompt:'On this fictional bench the master output and a sector are isolated. I’m restoring the master. What will the sector row show?',
   options:['It will still show 2:5','It will say None'],correct:0,
   cue:'Read the master row and the sector row independently. Notice the amber indicator.',
   why:'The master has returned to normal. The remaining sector explains why the Disablement lamp is still on.',
   read:s=>[['Master',master(s)],['Sectors',sectors(s)]]
  }
 ],[
  {
   frames:[11,12],area:'state',title:'A loop in motion',
   prompt:'The bench has loop 2 selected. What should I see immediately after the allocation request?',
   options:['Both loops starting','Only loop 2 starting'],correct:1,
   cue:'Read one loop at a time. The number in the prompt matters.',
   why:'The second line starts to change. Loop 1 is still complete. We’ll follow loop 2 through the remaining indications in the demonstration.',
   read:s=>[['Loop 1',s.loops[1]],['Loop 2',s.loops[2]]]
  },{
   frames:[23,24],area:'lcd',title:'Two rows on one loop',
   prompt:'We’re moving to the next entry on the loop 2 map. Must it be in the same zone as the stores sensor?',
   options:['No, the zone can change','Yes, it must stay in zone 3'],correct:0,
   cue:'Compare the loop in the heading with the zone at the bottom.',
   why:'The workshop interface sits on the same loop as the stores sensor, but the two points serve different areas.',
   read:(s,v)=>[['Map',v.title.split(' · ').at(-1)],['Area',v.lines[3]]]
  }
 ],[
  {
   frames:[4,5],area:'lcd',title:'One fault or two?',
   prompt:'There are two active records here. Does that mean the second entry must be another fault?',
   options:['No, it could be a disablement','Yes, both will be faults'],correct:0,
   cue:'Read the event type before you count the faults. Then check which location each record names.',
   why:'The first report concerns the stores sensor. The next is a separate reception disablement. These are two different handover items.',
   read:(s,v)=>[['Type',v.lines[1].split(' ')[0]],['Location',v.lines[2]]]
  },{
   frames:[18,19],area:'indicators',title:'A name in the directory',
   prompt:'The stores sensor has lost communication. Can its name still appear when I open the device label?',
   options:['No, the label must disappear','Yes, the label can still appear'],correct:1,
   cue:'Think about where the directory name comes from. Keep the Fault lamp in view.',
   why:'The panel still has a name for this address. Finding that name leaves the current fault exactly where it was.',
   read:(s,v)=>[['Screen',s.screen==='device-loop'?v.lines[0]:v.lines[1]],['Fault lamp',lamps(v).includes('Fault')?'On':'Off']]
  }
 ],[
  {
   frames:[1,2],area:'lcd',title:'Two entries to account for',
   prompt:'In this rehearsal the written handover has two output entries. Will reading the second one reduce the total?',
   options:['Yes, the first one is cleared','No, only the position changes'],correct:1,
   cue:'The first number is where you are. The second is how many entries are in the list.',
   why:'The display changes from the first record to the second. We’re still looking at a two-entry handover.',
   read:(s,v)=>[['Position',v.lines[0]],['Record',v.lines[2].replace(/^Fictional /,'')]]
  },{
   frames:[13,14],area:'state',title:'Two lines in the job book',
   prompt:'The loop exercise is about to finish in our rehearsal. What happens to the separate sector record?',
   options:['It stays in the record','It disappears automatically'],correct:0,
   cue:'Compare the loop state and the sector selection as separate parts of the exercise.',
   why:'Loop 2 changes to complete. The second row still shows the same sector. Keep a separate record of each part of the job.',
   read:s=>[['Loop 2',s.loops[2]],['Sectors',sectors(s)]]
  }
 ]
];

// The persisted slide number still addresses the original lesson. This lets
// older attempts resume exactly where they left off without a schema migration.
export function decisionAt(a,count){
 return a.slide===0?0:a.slide===count-2?1:null;
}
export function turnPage(a,count,direction){
 if(direction===1){
  if(a.slide>=count-1)return false;
  if(!a.predicting&&decisionAt(a,count)!==null)a.predicting=true;
  else{a.slide++;a.predicting=false;}
 }else if(direction===-1){
  if(a.predicting)a.predicting=false;
  else if(a.slide>0){a.slide--;a.predicting=decisionAt(a,count)!==null;}
  else return false;
 }else return false;
 return true;
}

const choice=n=>n===0||n===1;
export function predict(a,count,n){
 const index=decisionAt(a,count);
 if(a.stage!=='lesson'||!a.predicting||index===null||!choice(n))return false;
 if(!Array.isArray(a.forecasts))a.forecasts=[null,null];
 const past=a.forecasts[index];
 if(choice(past?.last))return false;
 a.forecasts[index]={first:choice(past?.first)?past.first:n,last:n};
 return true;
}
export function retryPrediction(a,count){
 const index=decisionAt(a,count);
 if(a.stage!=='lesson'||!a.predicting||index===null||!choice(a.forecasts?.[index]?.last))return false;
 a.forecasts[index].last=null;
 return true;
}

export function compareFrames(i,index,guided,adapter){
 const item=predictions[i][index];
 return item.frames.map(n=>{
  const panel=guided.frames[n],view=adapter.view(panel);
  return {panel,rows:item.read(panel,view)};
 });
}

const icon='<svg aria-hidden="true" viewBox="0 0 28 28"><path d="M2 14h6l4-10 4 20 4-10h6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>';

const spokenRows=rows=>rows.map(([label,value])=>label+', '+value).join('. ');
function recordCard({rows},before,i,selected,answered){
 const title=answered?(i===0?'Before':'After'):'On the panel';
 const html=`<span class="ps-tag"><i aria-hidden="true"></i>${title}</span>`+
  rows.map(([key,value],n)=>`<span class="ps-value ${i&&value!==before[n][1]?'ps-changed':''}"><small>${esc(key)}</small><b>${esc(value)}</b></span>`).join('');
 if(!answered)return '<div class="ps-card">'+html+'</div>';
 return `<button type="button" class="ps-card" data-fa="compare-${i}" aria-pressed="${selected===i}">${html}</button>`;
}

export function renderPrediction(i,index,guided,adapter,past,selected=1,review=false){
 const item=predictions[i][index],pair=compareFrames(i,index,guided,adapter);
 const answered=review||choice(past?.last),right=past?.last===item.correct;
 const show=answered&&selected===1?1:0;
 const status=review?'What changed':right?past.first===item.correct?'You spotted it':'That’s it this time':'Let’s compare';
 const feedback=(!right&&!review?item.cue+' ':'')+item.why;
 const rows=answered?pair:pair.slice(0,1);
 const extra=`<section class="ps-point" aria-label="Ungraded prediction">
    <div class="ps-strip ${answered?'ps-pair':''}">${rows.map((row,j)=>recordCard(row,pair[0].rows,j,show,answered)).join('')}</div>
    ${answered?`<div class="ps-feedback ${right||review?'ps-positive':''}" data-ps-result role="status">
      <strong>${icon}${esc(status)}</strong><p>${esc(feedback)}</p></div>
      <div class="ps-switch"><span>Tap Before or After to see the panel.</span>${review?'':'<button type="button" class="fa-btn fa-inline" data-fa="predict-again">Try again</button>'}</div>`:
     `<div class="ps-choices">${item.options.map((option,n)=>`<button class="fa-btn" type="button" data-fa="forecast-${n}"><span>${n?'B':'A'}</span>${esc(option)}</button>`).join('')}</div>
      ${past?'<p class="ps-clue">'+esc(item.cue)+'</p>':''}`}
   </section>`;
 const speech=answered?[status,feedback].join('. '):
  [item.prompt,spokenRows(pair[0].rows)+'.',past?item.cue:'',item.options.join('. Or ')+'?'].filter(Boolean).join(' ');
 return {title:item.title,body:item.prompt,extra,area:item.area,panel:pair[show].panel,speech,answered,
  kicker:review?'Replay the example':'Prediction '+(index+1)+' of 2 · Ungraded',show};
}

export function debrief(session,m){
 const a=session.academy,items=predictions[a.i],questions=session.queue.slice(2,m.checks.length+2);
 const attempts=questions.filter(q=>q.attempts.length);
 const first=attempts.filter(q=>q.attempts[0].correct).length;
 const corrected=questions.findIndex(q=>q.passed&&!q.attempts[0]?.correct);
 const tried=items.filter((_,i)=>choice(a.forecasts?.[i]?.first)).length;
 const predicted=items.filter((item,i)=>a.forecasts?.[i]?.first===item.correct).length;
 const missed=items.findIndex((item,i)=>choice(a.forecasts?.[i]?.first)&&a.forecasts[i].first!==item.correct);
 const advice=corrected>=0?'You came back to a tricky question and got it. '+m.checks[corrected].why:
  missed>=0?'A detail worth revisiting. '+items[missed].cue:
  tried===2?'You spotted both changes on your first look. Now try explaining the difference to a colleague.':
  'A useful handover habit. '+items[0].cue;
 const pill=(name,value)=>`<div><b>${esc(value)}</b><small>${esc(name)}</small></div>`;
 const qstat=first+' / '+attempts.length;
 const status=tried?predicted+' / '+tried:'Skipped';
 const html=`<section class="ps-debrief" aria-label="Your practice record">
   <h2>Correct on your first try</h2>
   <div class="ps-scores">${pill('Knowledge check',qstat)}${pill('Predictions',status)}</div>
   <p>${esc(advice)}</p>
   <div class="ps-review">${items.map((item,index)=>{
    const record=a.forecasts?.[index];
    const note=!choice(record?.first)?'Skipped':record.first===item.correct?'First try':record.last===item.correct?'Corrected':'Revisit';
    return `<button type="button" class="fa-btn" data-fa="review-example-${index}"><span>${esc(item.title)}</span><small>${note} ›</small></button>`;
   }).join('')}</div>
  </section>`;
 return {html,advice,first,tried,predicted};
}

// Show the learner's own last confirmed state, even if an alternative route
// got them there. The preview neither rewinds their keys nor completes a step.
export function recovery(a,plan,adapter,result,peek){
 if(a.stage!=='guided'||result.done||result.matched>=0)return null;
 const anchor=plan.assess(a.guided.slice(0,result.anchor));
 const current=adapter.view(result.panel),previous=adapter.view(anchor.panel);
 const panel=peek?anchor.panel:result.panel;
 const summary=peek?'You’re looking back at your last checkpoint. Your own panel is untouched.':
  current.title!==previous.title?'Compare this screen with your last checkpoint.':'The heading still matches. Compare the field or selection with your last checkpoint.';
 const html=`<aside class="ps-recover"><strong>${peek?'Last checkpoint':'Your screen'}</strong>
   <span>${esc(peek?previous.title:current.title)}</span>
   <button type="button" class="fa-btn" data-fa="peek" aria-pressed="${!!peek}">${peek?'Back to my screen':'Preview checkpoint'}</button>
   <small>${esc(summary)}</small></aside>`;
 return {html,panel,summary};
}

// A returning engineer can drop into one example without opening a course
// session. These spoken handovers use only the guided job, even in module 8.
export const skills=[
 {
  topic:'Access and prompts',
  link:'Come round to the front with me. What catches your eye first?',
  ask:'A colleague says, “I used F1 last time.” What would you ask them to check first?',
  example:'What does it say just above F1 now? We saw Control on one page and Disp Test on the next.'
 },{
  topic:'Reading a drill replay',
  link:'Remember how you checked the lamps against the display at Alder House? Let’s use both again while the messages are changing.',
  ask:'A colleague only caught the last report in the drill. How would you tell them where the sequence began?',
  example:'I’d point to the first call point and its time at the top. The later reports scrolled underneath. I could still see the Fire lamp when we left the detail page.'
 },{
  topic:'Menus and addresses',
  link:'At Birch Mill you found the first report. This time let’s take a location from a note and work back to the point it describes.',
  ask:'Two connections share one device address. How would you explain which one you meant?',
  example:'I’d give the line as well as the device and the loop. In our example I checked the prompts as I went, because F2 offered a different field each time.'
 },{
  topic:'Checking a label edit',
  link:'You’ve found a point by its name. Imagine how hard that search would be if someone had given it the wrong name.',
  ask:'A colleague sees BAY4 in the directory and says, “That’s saved, then?” How would you answer?',
  example:'I can see BAY4 in the working copy. The saved copy still shows the old name. We need separate evidence for each copy.'
 },{
  topic:'Tests and output states',
  link:'At Oak Yard you checked two copies of a name. Keep that habit of checking two things separately as we move onto the practice bench.',
  ask:'You’ve seen a response from zone 2. What would you tell the next engineer about the state of the exercise?',
  example:'The response was recorded, and zone 2 was still on test. I’d account for the output selections separately as well.'
 },{
  topic:'Loop progress and zones',
  link:'You’ve seen a response recorded while a test was still running. How would you tell when a different job had really finished?',
  ask:'The drawing puts both points on loop 2. What else would you look for on their map entries?',
  example:'I’d read each location and zone. In our map, the stores sensor and workshop interface shared a loop and served different areas.'
 },{
  topic:'Interpreting fault records',
  link:'The loop map gave you a name and a place. Now let’s see how much that name can tell you about a fault.',
  ask:'Reception can still find the stores sensor by name. How would you explain why you’re still investigating?',
  example:'I can see its name in the directory, and the panel still reports a communication fault. I’ve also got a separate reception disablement to account for.'
 },{
  topic:'Shift handover rehearsal',
  link:'You’ve separated two reports and checked the location behind a name. Let’s put those skills together while you take over from someone else.',
  ask:'The loop exercise is complete. What would you say if your colleague asked whether that covered everything in the handover?',
  example:'I saw the loop reach complete. The sector entry was still there, so I’d keep it on the handover as a separate item.'
 }
];

export function refresherMenu(){
 return `<details class="ps-topics">
   <summary>${icon}<span>Quick refresher<small>Pick a skill · Two predictions and a handover</small></span></summary>
   <p>Already know this panel? Try any of these fictional jobs. Your course place stays put. There’s no XP or badge for this practice.</p>
   <div>${skills.map((s,i)=>`<button class="fa-btn" type="button" data-fa="refresh-${i}">${esc(s.topic)}<span aria-hidden="true">›</span></button>`).join('')}</div>
  </details>`;
}

export function refresherSummary(a){
 const skill=skills[a.i],items=predictions[a.i];
 const first=items.filter((item,n)=>a.forecasts?.[n]?.first===item.correct).length;
 const now=items.filter((item,n)=>a.forecasts?.[n]?.last===item.correct).length;
 const missed=items.find((item,n)=>a.forecasts?.[n]?.last!==item.correct);
 const feedback=first===2&&now===2?'You spotted both changes first time.':now===2?'You came back and got both.':
  (now?'You’ve got one of the two. ':'Let’s go over that again. ')+missed.cue;
 return {first,now,feedback,prompt:skill.ask,example:skill.example};
}

// Help belongs to one practical in one saved attempt. A different route can be
// legitimate. Wait for a rejected press or an abandoned detour before counting.
export const helpThreshold=3;
export const hintReady=a=>['guided','solo'].includes(a.stage)&&a.practiceHelp?.[a.stage]?.tries>=helpThreshold;
export function trackSetback(a,before,after,action){
 if(!['guided','solo'].includes(a.stage)||before.done||hintReady(a))return false;
 const state=a.practiceHelp?.[a.stage]??{tries:0};
 let missed=action==='rejected';
 if(!missed){
  if(before.matched>=0&&after.matched<0)state.departure=before.matched;
  if(after.matched>=0||after.group!==before.group){
   missed=before.matched<0&&after.group===before.group&&
    (action==='rewind'||after.matched<=state.departure);
   delete state.departure;
  }
 }
 if(missed)state.tries++;
 a.practiceHelp??={};
 a.practiceHelp[a.stage]=state;
 return missed;
}

// Clues describe the current control and evidence to consult. Numbers, names
// and choices that identify the assessed point still come from the learner.
export function practiceHint(result,adapter){
 const s=result.panel,key=result.next?.key;
 if(result.done)return '';
 if(adapter.autoKey(s))return 'The blank screen is part of the check. Watch the lamps and let the display return on its own.';
 if(result.matched<0){
  if(s.screen==='label-edit')return 'Compare the cursor and any old letters with your job sheet. Clear starts the draft again.';
  if(s.field)return 'Check the number against the visit brief. Del removes one digit if you need to correct it.';
  if(s.screen==='history-report')return 'This is the history list. Check whether the visit calls for a past record or something still active.';
  return 'You’re on '+adapter.view(s).title+'. Use Last checkpoint to get back to the last confirmed part of the job, then read the prompt again.';
 }
 if(key==='demo-door')return s.role==='al1'?
  'Find Open door beside the model name. It brings the inner controls into view.':
  'Look beside the model name for Close door. Check that the panel is back at level 1 afterwards.';
 if(key==='menu')return s.screen==='home'?
  'Use Menu under the function keys. Look at the four new prompts above the keys.':
  'Menu also takes you back out of the current page. Check the heading after it changes.';
 if(key==='f1'&&s.screen==='test-eng')return 'Look above F1 for Disp Test. The screen will go blank while all the lamps light for four seconds.';
 if(/^f[1-4]$/.test(key)){
  const prompt=adapter.view(s).softKeys[Number(key[1])-1];
  return 'Look for “'+prompt+'” just above '+key.toUpperCase()+'. Read the heading and any number in the box before selecting it.';
 }
 if(key==='enter')return 'Use the separate Enter key on the panel. Check the draft or practice prompt before accepting it.';
 if(key==='label-clear')return 'Use Clear to empty the old draft before typing the agreed name.';
 if(s.screen==='label-edit')return 'Compare the draft with the exact spelling in your visit brief. Add the next character at the cursor.';
 if(key?.startsWith('digit-'))return 'Read the field name on the display. Match it to the job sheet before entering the next digit on the keypad.';
 if(key?.startsWith('shortcut:')){
  const title={active:'Active events',zone:'Zone label',device:'Device label',map:'Loop map',edit:'Modify labels',loop:'Loop',control:'Control','zone-test':'Zone test'}[key.slice(9)];
  return 'Open Shortcuts below the display. Look for '+title+' and check the heading when the page opens.';
 }
 if(key?.startsWith('practice-role:'))return 'Check the practice roles below the cabinet. Choose the level that matches the work in your visit brief.';
 if(key?.startsWith('demo-loop-'))return 'Look in the fictional site controls below the panel. Match the loop to its current state and look for the next progress indication.';
 if(key?.startsWith('demo-strike:'))return 'Look below the panel for a trigger in the selected zone. Compare the On test and Tested lists afterwards.';
 if(key==='demo-authorise-service')return 'Check the fictional scope in the brief. The acknowledgement is in the site controls below the panel.';
 if(key==='demo-isolation-input'||key==='demo-clear-input')return 'Read the Input row under the panel. Use the matching site control and check how that row changes.';
 if(key==='demo-verify-normal')return 'Review the outstanding entries, then look for the separate restoration check in the site controls.';
 return 'Look for '+(key==='next'?'Next':'Previous')+' beneath the display. Read the top report separately from the report that moves.';
}

export function hintControl(a,clue){
 if(!hintReady(a))return '';
 return `<aside class="ps-help">
  ${clue?`<div class="ps-help-card" role="status"><strong>Tutor hint</strong><p>${esc(clue)}</p></div>`:''}
  <button type="button" class="fa-btn" data-fa="hint" aria-expanded="${!!clue}">
   <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"><path d="M9 18c0-5-4-4-4-9a7 7 0 0 1 14 0c0 5-4 4-4 9zM10 22h4"/></svg>
   ${clue?'Hide hint':'Hint'}</button>
 </aside>`;
}
