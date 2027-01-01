import {nextUnfinished,retakeDone,recordRetakeStage,retakeTarget,restartCurrentLesson} from './training-order.mjs?findr_release=0.47.69';
import {panelEdition,panelArt,themeAttributes,panelIntro} from './academy-panel-covers.mjs?findr_release=0.47.69';
import {isFixture} from './academy-demo.mjs?findr_release=0.47.87';
import {assessmentCard} from './academy-achievement.mjs';
import {captureStudyScroll,restoreStudyScroll} from './academy-scroll.mjs';
import {panelRecordingId,recordingSlot} from './academy-recording-route.mjs';
import {courseLabel,compactHeading,icon,createRail,knowledgeRail} from './academy-catalogue.mjs';
import {createLessonTutor,lessonRecap} from './academy-tutor.mjs?findr_release=0.47.87';
import {canAsk,setbacks,encouragement,threshold,hintDock} from './academy-practice.mjs';
import {demoHint} from './academy-demo.mjs?findr_release=0.47.87';
import {createVisit,refresher} from './academy-visit.mjs?findr_release=0.47.87';
import {voiceButton} from './academy-voice.mjs';
import {academy,legacyId,modules,plus} from './academy-plus.mjs?findr_release=0.47.87';
import {createRelay,renderRelay} from './xp-relay.mjs?findr_release=relay-classic-focus';
import {settleRelay} from './xp-relay-engine.mjs?findr_release=relay-classic-focus';
import {createWorkshop} from './xp-workshop.mjs';
import {caseInput,caseExport} from './revision-casework.mjs?findr_release=case-note-export';
import {createSchemeRevision} from './scheme-revision.mjs?findr_release=0.47.69';
import {createStandardsCourse} from './british-standards.mjs?findr_release=0.47.69';
import {CASE_SKINS,drawCaseReward,createCaseCabinet} from './xp-cases.mjs?findr_release=metal-finishes';
import {mountTargetRoom} from './xp-fps.mjs?findr_release=metal-finishes';
import {createCargoCabinet} from './xp-cargo.mjs?findr_release=range-and-road';
import {createTargetRange} from './xp-range.mjs?findr_release=range-and-road';
import {createCreditsBoard} from './xp-leaderboard.mjs?findr_release=xp-board';
import {createMotorClub} from './xp-motor-club.mjs?findr_release=relay-works';
import {applyLocker,readLocker,lockerChange,LOCKER_ITEMS,renderDeskKit,renderParkedCar} from './xp-locker.mjs?findr_release=relay-works';
import {panelBadgeIds,regularMatchBp,detectorRoll} from './xp-detector-drop.mjs?findr_release=readable-sweep';
import {SURPRISE_ID,SURPRISE_LESSON,SURPRISE_XP,createSurprise,savedSurprise,eligibleSurprise,surprisePool,STRICT_SURPRISE_ID,savedStrictSurprise,SURPRISE_STAKE,SURPRISE_PRIZES,surprisePrize,strictPool,createStrictSurprise,strictPlan,strictMove,strictFeedback} from './training-surprise.mjs?findr_release=surprise-ten';
import {createXpBreakShop,SHOP_ITEMS} from './xp-break-shop.mjs?findr_release=classic-oled';
import {validBonusTrial,newChoice,stepBonus,bonusPrize} from './bonus-round.mjs?findr_release=easy-two';
import {ARCADE_CLAIM_SPINS,arcadeClaimReward,arcadeBombBp} from './training-ranks.mjs?findr_release=relay-classic-focus';
import {renderXpArcade,createXpArcadeController,ARCADE_STAKE,slotResult,settleArcadeSpin,arcadeFreeSpinTerms,freeSpinXP,toolScatter,uniformDraw} from './xp-arcade.mjs?findr_release=classic-oled';
import {setting as readRankSetting,openDB as openRankDB} from './db.mjs';
import {FESS_STORE_KEY,validateFessStore,emptyFessStore} from './fess-mock-engine.mjs?findr_release=first-shot';
import {renderFieldRank,renderXpGuide,lessonRankXP,courseTaskXP,courseRoundXP,fieldRank,fieldRankTitle,courseRankXP,renderXpRosette,quizRankIds,paperRankIds,revisionRankCredits,rotateOffers,courseOfferRows,courseFire,lockCourseOffer,backupCourseAwards,restoreCourseAwards,quickMockRankIds,savedRevisionXP,rankCycle,validRankCycle,romanPrestige,MAX_FIELD_LEVEL,MAX_ACCEPTED_RANK,isPrestigeReady,legacyArcadeEarned,bonusLevelAward,settleLevelWallet,rankAfter,prestigeXpTarget} from './training-ranks.mjs?findr_release=relay-classic-focus';
import {createCoach,explain} from './training-coach.mjs?findr_release=0.47.87';
import {renderCourseMenuDrills,renderCoursePriorityPractice,prepareCourseMenuMap} from './training-menu-map.mjs';
import {createTrainingFeedback} from './training-feedback.mjs';
import {renderFireFace,applyTrainingFaceZoom} from './training-fire-face.mjs?findr_release=0.47.87';
import {createProgress,validateProgress,pauseRestoredClocks,courseBadgeUnlockedAt,rankCoursePasses,mergeRankCoursePasses,validateCourse,startLesson,getSession,currentTask,currentAttempt,saveSimulatorState,recordAttempt,recordHelp,retryTask,nextTask,retryMissed,courseSummary,lessonSummary,getSessionCourse,getQuizRounds,startQuizRound,setSessionClock,clockStatus,getResumableLesson,checkpointRunningClocks} from './training-engine.mjs?findr_release=course-task-xp';
import {createCourseLibrary,readCoursePack,courseSimulatorIds,COURSE_LIBRARY_KEY,validateTrainingPack,coursePackURL} from './training-catalogue.mjs?findr_release=0.47.87';
import {createTrainingStore,TRAINING_STORAGE_KEY} from './training-store.mjs?findr_release=training-write-guard';
import {getSimulator,createSimulation,transitionSimulation,simulationView,controlsFor,checkSimulation,simulatorKey,prepareTrainingSimulators} from './training-simulator.mjs?findr_release=0.47.87';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Stable, pseudo-random colour per course ID; a device or reload never rerolls it.
const patchHue=id=>{let seed=2166136261;for(const char of id)seed=Math.imul(seed^char.charCodeAt(0),16777619);return (seed>>>0)%360;};
const courseOrder=(a,b)=>a.at-b.at||a.c.id.localeCompare(b.c.id);
function retainedBadgeAt(progress,c,ledger=[]){
 const past=ledger.find(b=>b.id===c.id)?.at,current=courseBadgeUnlockedAt(progress,c);
 return current===null?past??null:past===undefined?current:Math.min(past,current);
}
function unionBadges(...lists){
 const earliest=new Map();
 for(const list of lists)for(const b of list??[])earliest.set(b.id,Math.min(b.at,earliest.get(b.id)??Infinity));
 return [...earliest].map(([id,at])=>({id,at})).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)).slice(0,500);
}
const repeatCount=(progress,c)=>Math.min(9,1+(progress?.courses?.[c.id]?.version===c.version?progress.courses[c.id].retakes??0:0));
const repeatMarker=n=>n>=2?'<span class="findr-repeat-count" title="'+n+' course completions">'+n+'</span>':'';
function paintHeaderRack(rack,progress,courses,ledger){
 if(!rack)return;
 const earned=courses.map(c=>({c,at:retainedBadgeAt(progress,c,ledger)})).filter(row=>row.at!==null).sort(courseOrder);
 const key=JSON.stringify(earned.map(({c})=>[c.id,c.model,c.trainerId,repeatCount(progress,c)]));
 if(rack.dataset.badges===key)return;
 rack.dataset.badges=key;rack.hidden=!earned.length;
 const name=earned.length+' unlocked course '+(earned.length===1?'badge':'badges')+' · View collection';
 rack.setAttribute('aria-label',name);rack.title=name;
 rack.innerHTML='<span class="findr-rack-grid" aria-hidden="true">'+earned.map(({c})=>'<span class="findr-rack-badge" title="'+esc(c.model)+'" data-earned-badge="'+esc(c.id)+'" style="--findr-patch-hue:'+patchHue(c.id)+'">'+courseCover(c)+repeatMarker(repeatCount(progress,c))+'</span>').join('')+'</span>';
 rack.scrollLeft=0;
}
// Reuse model artwork already shipped in the FINDR emulator and course galleries.
const bonusFaces=Object.freeze({
 'main:gent-nano':'gent-nano.webp',
 'main:ctec-xfp':'c-tec-xfp-32-zone.webp',
 'main:fike-twinflex':'fike-twinflexpro2.webp',
 'main:minerva-mx':'tyco-minerva-mx.webp',
 'main:gent-vigilon':'gent-vigilon-4-6-loop.webp',
 'main:galaxy-dimension':'honeywell-galaxy-mk7-keypad.webp',
 'main:texecom-premier-elite':'texecom-premier-elite-lcdlp-keypad.webp',
 'main:scantronic-ion':'eaton-scantronic-i-on-series.webp',
 'main:orisec-cp':'orisec-cp-50-cp-100-cp-200.webp',
 'main:menvier-mseries':'menvier-m750-m800-m800id.webp',
 'main:pyronix-enforcer':'pyronix-enforcer-v11.webp',
 'main:ade-accenta-optima':'ade-accenta-optima-lcd-keypad.webp',
 'main:risco-lightsys2':'risco-lightsys-2.webp',
 'main:hkc-quantum70':'hkc-quantum-70.webp',
 'c-tec-cast-zfp':'c-tec-cast-zfp-course-emulator.webp',
 'eaton-cf3000':'eaton-cf3000.webp',
 'simplex-4100es':'simplex-4100es-course-emulator.webp',
 'kentec-taktis-view-devices':'kentec-taktis.webp',
 'mxpro5':'advanced-mxpro5.webp',
 'gent-sentri-one':'gent-sentri-one.webp',
});
function bonusPanelPhoto(task,model){
 const name=bonusFaces[task.simulator.id];
 return name?`<figure class="findr-trial-panel-photo"><img data-bonus-panel-photo src="./panels/${name}" alt="${esc(model)} panel or keypad" width="152" height="108" decoding="async"></figure>`:'';
}
const statusText=status=>({independent:'Passed independently',helped:'Completed with help','in-progress':'In progress','not-started':'Ready to start'})[status]||'Ready to start';
const phases=['Meet the panel','Guided practice','Mixed practice','Final check'];
const featuredCourseIds=[academy.id,'field-cast-zfp-service','field-gent-vigilon-service','mxpro5-mx5404','sentri-one'];
const normaliseTrainingSearch=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// These are the same model-specific fascia images used by the FINDR trainers.
const coursePanelImages=Object.freeze({
 'c-tec-cast-zfp':'c-tec-cast-zfp-course-emulator.webp',
 'simplex-4100es':'simplex-4100es-course-emulator.webp',
 'main:gent-vigilon':'gent-vigilon-4-6-loop.webp',
 'main:gent-nano':'gent-nano.webp',
 'main:ctec-cfp':'c-tec-cfp-standard.webp',
 'main:kentec-sigma-cp':'kentec-sigma-cp.webp',
 'main:ctec-xfp':'c-tec-xfp-32-zone.webp',
 'main:fike-twinflex':'fike-twinflexpro2.webp',
 'main:minerva-mx':'tyco-minerva-mx.webp',
});
// The cover sheet is built from these exact FINDR simulator faces, using only
// fictional course fixtures. Service courses reuse the matching panel cover.
const trainingCoverIds=["c-tec-cast-zfp","eaton-cf3000","gent-sentri-one","kentec-taktis-view-devices","main:ade-accenta-optima","main:ctec-cfp","main:ctec-xfp","main:fike-twinflex","main:galaxy-dimension","main:gent-nano","main:gent-vigilon","main:hkc-quantum70","main:kentec-sigma-cp","main:menvier-mseries","main:minerva-mx","main:orisec-cp","main:pyronix-enforcer","main:risco-lightsys2","main:scantronic-ion","main:texecom-premier-elite","mxpro5","simplex-4100es"];
const trainingCoverIndex=new Map(trainingCoverIds.map((id,index)=>[id,index]));
const coverAliases=new Map([['gent-vigilon-service','main:gent-vigilon'],['c-tec-cast-zfp-service','c-tec-cast-zfp'],['mxpro5-service','mxpro5'],['gent-sentri-one-service','gent-sentri-one']]);
function courseCover(course){
 if(course.id===academy.id)return '<span class="training-cover" style="background:transparent url(./panels/gent-vigilon-plus.webp) center/contain no-repeat" aria-hidden="true"></span>';
 const id=coverAliases.get(course.trainerId)||course.trainerId,index=trainingCoverIndex.get(id);
 if(index===undefined)return '<span class="training-cover training-cover-placeholder" aria-hidden="true"><span class="training-mini-panel"><i></i><b>•••</b></span></span>';
 const x=(index%4)*100/3,y=Math.floor(index/4)*20;
 return `<span class="training-cover" aria-hidden="true" data-training-cover="${esc(id)}" style="--cover-x:${x}%;--cover-y:${y}%"></span>`;
}
function taskMix(items){
 const practicals=items.filter(t=>t.kind==='practical'),questions=items.filter(t=>t.kind==='question');
 return [practicals.length?`${practicals.length} panel ${practicals.length===1?'task':'tasks'}`:'',questions.length?`${questions.length} ${questions.length===1?'question':'questions'}`:''].filter(Boolean).join(' · ');
}
function lessonPreview(lesson,showXP){
 return `<details class="training-lesson-preview"><summary>Preview tasks &amp; XP</summary><ul>${lesson.tasks.map(t=>`<li>${esc(t.prompt)} ${showXP(t.id)}</li>`).join('')}</ul></details>`;
}
function panelReference(trainer){
 const image=coursePanelImages[trainer.id]||trainer.image;
 if(typeof image!=='string'||!/^[a-z0-9.-]+\.(webp|png|svg|jpe?g)$/i.test(image))return '';
 const url='./panels/'+esc(image);
 return `<figure class="training-fascia-reference"><a href="${url}" target="_blank" rel="noopener" aria-label="Open full-size FINDR panel reference for ${esc(trainer.title)} in a new tab"><img src="${url}" alt="${esc(trainer.title)} panel fascia" decoding="async"></a><figcaption>Panel reference</figcaption></figure>`;
}



const MAX_RANK_FILE = 20*1024*1024;
const RECOVERY_KEY='findr-profile:before-restore';
const isRankId = value=>typeof value==='string'&&/^[a-z0-9][a-z0-9._:-]{0,159}$/i.test(value)&&!['constructor','prototype','__proto__'].includes(value);
function validateRankFile(raw){
 const fail=()=>{throw new Error('That is not a supported FINDR rank backup. Nothing was changed.');};
 if(raw?.format==='findr-rank-backup'&&raw.version===4)return validateFullRankFile(raw);
 if(raw?.format!=='findr-rank-backup'||![1,2,3].includes(raw.version)||!Array.isArray(raw.courses)||raw.courses.length>500)fail();
 const ids=rows=>Array.isArray(rows)&&rows.length<=500&&rows.every(isRankId)&&new Set(rows).size===rows.length;
 if(!ids(raw.quizzes)||!ids(raw.papers))fail();
 const awards=map=>map&&typeof map==='object'&&!Array.isArray(map)&&Object.keys(map).length<=500&&Object.entries(map).every(([id,value])=>isRankId(id)&&Number.isSafeInteger(value)&&value>0&&value<=10000);
 if(raw.version>=2&&(!ids(raw.mocks)||!['quiz','mock','paper'].every(kind=>awards(raw.awards?.[kind]))||raw.courses.some(row=>!awards(row?.awards))))fail();
 if(raw.version===3&&!validRankCycle(raw.rankMeta))fail();
 const seen=new Set();
 for(const row of raw.courses){
  if(!isRankId(row?.id)||seen.has(row.id)||!Number.isSafeInteger(row.version)||row.version<1||!Number.isSafeInteger(row.revision)||row.revision<1||row.unlockedAt!==undefined&&(!Number.isSafeInteger(row.unlockedAt)||row.unlockedAt<0||row.unlockedAt>8640000000000000)||!Array.isArray(row.passes)||row.passes.some(p=>typeof p?.independent!=='boolean')||!ids(row.passes.map(p=>p.id)))fail();
  seen.add(row.id);
 }
 return raw;
}

function validateFullRankFile(raw){
 const fail=()=>{throw Error('That is not a complete FINDR profile backup. Nothing changed.');};
 if(raw?.format!=='findr-rank-backup'||raw.version!==4||!raw.profile||!Object.hasOwn(raw.profile,'courseLibrary'))fail();
 const {training,revision,courseLibrary}=raw.profile;
 if(!training||!revision||!courseLibrary)fail();
 const seen=new Set(),plain=(value,depth=0)=>{
  if(depth>110||typeof value==='number'&&!Number.isFinite(value))fail();
  if(!value||typeof value!=='object')return;
  for(const [key,entry]of Object.entries(value)){
   if(['__proto__','constructor','prototype'].includes(key))fail();
   plain(entry,depth+1);
  }
 };
 plain(raw.profile);
 validateProgress(training);
 validateFessStore(revision);
 if(revision.rankMeta!==undefined&&!validRankCycle(revision.rankMeta))fail();
 for(const key of ['rankQuizCredits','rankQuizDone','rankMockCredits','rankPaperCredits']){
  const ids=revision[key];
  if(ids!==undefined&&(!Array.isArray(ids)||ids.length>500||!ids.every(isRankId)||new Set(ids).size!==ids.length))fail();
 }
 if(revision.rankAwards!==undefined){
  if(!revision.rankAwards||typeof revision.rankAwards!=='object'||Array.isArray(revision.rankAwards))fail();
  for(const [kind,values]of Object.entries(revision.rankAwards)){
   if(!['quiz','mock','paper'].includes(kind)||!values||typeof values!=='object'||Array.isArray(values)||Object.keys(values).length>500)fail();
   if(Object.entries(values).some(([id,n])=>!isRankId(id)||!Number.isSafeInteger(n)||n<0||n>10000))fail();
  }
 }
 if(courseLibrary.schemaVersion!==1||!Array.isArray(courseLibrary.packs)||courseLibrary.packs.length>100)fail();
 for(const entry of courseLibrary.packs){
  if(!entry||!isRankId(entry.packId)||seen.has(entry.packId)||entry.packId!==entry.pack?.packId||!Array.isArray(entry.history))fail();
  seen.add(entry.packId);
  if(entry.sourceURL)coursePackURL(entry.sourceURL);
  validateTrainingPack(entry.pack,{imported:true});
  for(const previous of entry.history){if(previous?.pack?.packId!==entry.packId)fail();validateTrainingPack(previous.pack,{imported:true});}
 }
 return raw;
}
const emptyCourseLibrary=()=>({schemaVersion:1,packs:[]});
const createFullRankFile=(training,revision,courseLibrary)=>({
 format:'findr-rank-backup',version:4,savedAt:new Date().toISOString(),profile:{training,revision,courseLibrary:courseLibrary??emptyCourseLibrary()}
});

// Read complete profile records together; restore commits everything or nothing.
async function rankFileTransaction(merge,{full=false,recovery=false}={}){
 const db=await openRankDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('settings',merge?'readwrite':'readonly'),settings=tx.objectStore('settings');
  const training=settings.get(TRAINING_STORAGE_KEY),library=full?settings.get(COURSE_LIBRARY_KEY):null,previous=recovery?settings.get(RECOVERY_KEY):null,revision=settings.get(FESS_STORE_KEY);
  let output,failure;
  tx.oncomplete=()=>resolve(output);
  tx.onabort=()=>reject(failure||tx.error||new Error('Device storage could not be updated. Nothing was changed.'));
  revision.onsuccess=()=>{
   try{
    const progress=validateProgress(training.result??createProgress());
    const practice=validateFessStore(revision.result);
    if(!merge){output={progress,practice,courseLibrary:library?.result,previous:previous?.result};return;}
    output=merge(progress,practice,library?.result);
    if(output.added)settings.put(output.progress,TRAINING_STORAGE_KEY);
    if(output.revisionAdded)settings.put(output.practice,FESS_STORE_KEY);
    if(output.archive)settings.put(output.archive,output.archiveKey);
    if(output.courseLibrary)settings.put(output.courseLibrary,COURSE_LIBRARY_KEY);
   }catch(error){failure=error;tx.abort();}
  };
 });
}

export function createTrainingController({app,fetcher=globalThis.fetch,store=createTrainingStore(),library=createCourseLibrary({fetcher}),feedbackSound=createTrainingFeedback(),notifyRank=()=>{},onRankChange=()=>{},onLevelUp=()=>{}}={}){
 let bank=null,progress=null,courseId='',detail='',loading=null,error='',pending=null,busy=false,saveConflict=false,epoch=0,saveSerial=0,guideText='',guideKey='',resetConfirm=false,motorRoute=false,boardRoute=false,rangeRoute=false,cargoRoute=false,caseRoute=false,arenaRoute=false,room=null;
 let libraryOpen=false,libraryBusy=false,libraryStatus='',libraryError='',importPlan=null,importURL='',importFile=null,importAbort=null,manufacturerFilter='',courseQuery='',preferenceError='',clockBusy=false,pauseRequestedAt=null,lastClockCheckpointAt=0;
 app.addEventListener("click",caseExport);app.addEventListener("input",caseInput);app.addEventListener("change",caseInput);
 const schemes=createSchemeRevision(app);app.addEventListener("click",schemes.click);app.addEventListener("change",schemes.change);
 const standards=createStandardsCourse(app);app.addEventListener("click",standards.click);app.addEventListener("change",standards.change);
 const active=()=>['#training','#surprise'].includes(location.hash.split('/')[0]);
 const course=()=>courseId===STRICT_SURPRISE_ID?savedStrictSurprise(state()):courseId===SURPRISE_ID?savedSurprise(state()):bank?.courses.find(c=>c.id===courseId);
 let surpriseNotice='';
 const profileRoute='#training/@profile';
 let quizCredits={},quizBankPromise,rankNotice='',prestigeNotice='',prestigeAsk=false,advanceAsk=false,advanceNotice='',rankRestorePlan=null;
 function getRankQuizBank(){
  if(!quizBankPromise)quizBankPromise=Promise.resolve().then(()=>fetcher('./data/fess-mocks.json')).then(response=>{if(!response.ok)throw Error('Quiz bank unavailable');return response.json();}).catch(()=>{quizBankPromise=null;return null;});
  return quizBankPromise;
 }
 function refreshQuizCredits(){
  return Promise.all([getRankQuizBank(),readRankSetting(FESS_STORE_KEY)]).then(([bank,saved])=>bank?revisionRankCredits(validateFessStore(saved),bank):null).catch(()=>null);
 }
 const state=()=>pending||progress;
 const disabled=()=>busy||!!pending||libraryBusy;
 const button=(id,label,extra='',primary=false)=>`<button type="button" data-training-action="${id}" class="${primary?'primary':'secondary'}" ${disabled()?'disabled':''} ${extra}>${label}</button>`;
 const tasks=c=>[...c.lessons.flatMap(l=>l.tasks),...(c.finalCheck?.tasks||[]),...(c.followUps||[]),...getQuizRounds(c).flatMap(r=>r.tasks)];
 function soundControl(){return `<div class="training-sound-control"><button type="button" class="secondary" data-training-action="sound-toggle" aria-pressed="${!feedbackSound.muted}" aria-label="${feedbackSound.muted?'Turn on quiet training feedback sounds':'Mute training feedback sounds'}">${feedbackSound.muted?'♩ Sound off':'♪ Sound on'}</button>${preferenceError?`<small role="alert">${esc(preferenceError)}</small>`:''}</div>`;}
 function activityXP(result,kind){
  return result?renderXpRosette(result.amount,result.earned,kind):'';
 }
 function roundButtons(c,lessonId){
  const rounds=getQuizRounds(c,lessonId);
  return rounds.length?`<div class="training-quiz-rounds"><span>Optional · check your understanding</span>${rounds.map(r=>`<span>${button('quiz-round',esc(r.title),`data-round-id="${esc(r.id)}"`)} ${activityXP(courseRoundXP(progress,c,r.id),'round')}</span>`).join('')}</div>`:'';
 }
 function timerControls(c){const session=getSession(state(),c);if(session?.mode!=='quiz')return '';const clock=clockStatus(state(),c);return `<details class="training-timer-options" ${clock.enabled?'open':''}><summary>Optional practice timer${clock.enabled?' · '+(clock.running?'running':'paused'): ' · off'}</summary><p>No score penalty. Pause, turn it off, or keep answering when time is up.</p><span id="training-clock-status" role="timer">${clock.enabled?timeLabel(clock.remainingMs):'Untimed round'}</span><div>${clock.enabled?button(clock.running?'clock-pause':'clock-resume',clock.running?'Pause timer':'Resume timer')+button('clock-off','Turn timer off'):button('clock-enable','Add a practice timer')}</div></details>`;}
 function timeLabel(ms){const seconds=Math.max(0,Math.ceil(ms/1000));return seconds?`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')} remaining`:'Time reached — keep going, no penalty.';}
 function pauseClock(){const c=course();if(!c||!state())return;const clock=clockStatus(state(),c);if(!clock.running)return;pauseRequestedAt=Date.now();if(busy||pending)return;const at=pauseRequestedAt;pauseRequestedAt=null;void commit(setSessionClock(progress,c,'pause',{now:at}));}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseClock();feedbackSound.stop();rushSound.stop();}});
 window.addEventListener('pagehide',pauseClock);
 async function checkpointClock(){
  if(document.hidden||disabled()||!active()||!progress||!course()||!clockStatus(progress,course()).running||Date.now()-lastClockCheckpointAt<5000)return;
  const operation=++saveSerial,now=Date.now(),snapshot=checkpointRunningClocks(progress,{now,courseId:courseId});lastClockCheckpointAt=now;
  try{const saved=await store.save(snapshot);if(operation===saveSerial)progress=saved;}
  catch(e){if(operation===saveSerial){pending=snapshot;saveConflict=e.code==='TRAINING_PROGRESS_CONFLICT';error=e.message||'The practice timer has not saved. Keep this page open and retry.';paint();}}
 }

 setInterval(()=>{if(!active()||!state()||!course())return;const clock=clockStatus(state(),course()),label=app.querySelector('#training-clock-status');if(label&&clock.enabled)label.textContent=timeLabel(clock.remainingMs);if(clock.expired&&clock.running&&!clockBusy&&!disabled()){clockBusy=true;void commit(setSessionClock(state(),course(),'pause')).finally(()=>{clockBusy=false;});}else if(clock.running&&!clockBusy)void checkpointClock();},500);
 function sources(ids=[]){return `<details class="training-sources"><summary>Sources · ${ids.length} reference${ids.length===1?'':'s'}</summary><ul>${ids.map(id=>{const s=bank.sources.find(s=>s.id===id);if(!s)return '';let url;try{url=new URL(s.url);if(url.protocol!=='https:')return '';if(s.pdfPage)url.hash='page='+s.pdfPage;}catch{return '';}return `<li><a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}${s.pdfPage?' · PDF p. '+esc(s.pdfPage):''}</a><span>${esc([s.manufacturer||s.publisher||course()?.manufacturer,s.revision,s.printedPage?'Printed p. '+s.printedPage:'',s.section].filter(Boolean).join(' · '))}</span></li>`;}).join('')}</ul><p>Course text and simulated data work offline after setup. Original manufacturer links need a connection unless you already have that manual saved.</p></details>`;}
 function saveStatus(){return `<div class="training-save ${error?'has-error':''}" role="status" id="training-save-status">${busy?'Saving progress…':error?esc(error):'Progress saved on this device.'}${saveConflict?'':pending?'<button class="secondary" data-training-action="retry-save">Retry saving</button>':''}</div>`;}
 function courseBadge(c,{earned=false,patchIndex}={}){
  const id='findr-course-patch-'+patchIndex;
  return `<span class="training-panel-badge ${earned?'is-earned':''}" ${earned?'style="--findr-patch-hue:'+patchHue(c.id)+'"':''}>
   <span class="training-patch-face" aria-hidden="true">
    <svg class="training-patch-art" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" focusable="false">
     <defs>
      <path id="${id}-top" d="M 20 100 A 80 80 0 0 1 180 100"/>
      <path id="${id}-bottom" d="M 22 100 A 78 78 0 0 0 178 100"/>
      <pattern id="${id}-weave" width="5" height="5" patternUnits="userSpaceOnUse">
       <path d="M -1 1 L 1 -1 M 0 5 L 5 0 M 4 6 L 6 4" stroke="#fff" stroke-width=".7" opacity=".15"/>
       <path d="M 0 0 L 5 5" stroke="#000" stroke-width=".8" opacity=".55"/>
      </pattern>
     </defs>
     <circle class="training-patch-outer" cx="100" cy="100" r="96"/>
     <circle class="training-patch-cord" cx="100" cy="100" r="94"/>
     <circle class="training-patch-thread" cx="100" cy="100" r="94"/>
     <circle class="training-patch-cloth" cx="100" cy="100" r="89"/>
     <circle cx="100" cy="100" r="89" fill="url(#${id}-weave)"/>
     <circle class="training-patch-inner" cx="100" cy="100" r="65"/>
     <circle class="training-patch-seam" cx="100" cy="100" r="63"/>
     <path class="training-patch-pips" d="M20 96l4 4-4 4-4-4z M180 96l4 4-4 4-4-4z"/>
     <text class="training-patch-rim"><textPath href="#${id}-top" startOffset="50%">I DID A TRAINING COURSE</textPath></text>
     <text class="training-patch-rim training-patch-rim-bottom"><textPath href="#${id}-bottom" startOffset="50%">AND ALL I GOT WAS THIS LOUSY BADGE</textPath></text>
     <text class="training-patch-mark" x="100" y="66">FINDR</text>
     <path class="training-patch-pips" d="M84 134l3 3-3 3-3-3z M100 132l5 5-5 5-5-5z M116 134l3 3-3 3-3-3z"/>
    </svg>
    <span class="training-patch-panel">${courseCover(c)}</span>${earned?repeatMarker(repeatCount(state(),c)):''}
   </span>
   <span class="training-panel-badge-status">${earned?(repeatCount(state(),c)>1?'✓ '+repeatCount(state(),c)+' completions':'✓ Earned'):'Locked'}</span>
  </span>`;
 }
 function completionBadge(c){
  return `<a href="${profileRoute}" class="training-badge-earned" aria-label="Panel badge earned. View Training Profile">✓ Panel badge earned</a>`;
 }
 const builtIns=()=>bank.courses.filter(c=>!c.authorSupplied&&!c.libraryPackId);
 function hasRankRun(saved,credits){
  return !!(credits.xp||credits.engaged||credits.rankMeta?.arcadeSeq||builtIns().some(c=>Object.values(saved.courses[c.id]?.results??{}).some(r=>r.attempts?.length)));
 }
 function revisionNext(){
  if(!Object.hasOwn(quizCredits,'nextQuiz'))return '';
  const q=quizCredits.nextQuiz;
  return q?`<aside class="findr-next-quiz"><strong>${q.replay?'Quiz ready to repeat for XP':'Next quiz for XP'}</strong><p>${esc(q.title)}</p><a class="inline-action" href="#quizzes">Open quizzes</a></aside>`
   :'<aside class="findr-next-quiz"><strong>Quiz XP claimed for today</strong><p>You can still practise. Repeat quiz rewards return tomorrow (UTC).</p><a class="inline-action" href="#fess-mocks">Try a quick mock</a></aside>';
 }
 function renderAdvance(){
  const rank=fieldRank(progress,bank.courses,quizCredits),ready=rank.level===MAX_FIELD_LEVEL&&rank.rank+1<MAX_ACCEPTED_RANK;
  return `<section class="training-advance" aria-labelledby="training-advance-title"><h2 id="training-advance-title">Accept your next rank</h2>
  <p role="status">${esc(advanceNotice)}</p>${quizCredits.rankMeta?.rank===undefined&&quizCredits.rankMeta?.walletLevel===undefined&&rank.level>1?'<p>XP and badges from the old ladder are kept. Previous XP titles weren’t accepted ranks; reach Level 15 and confirm to make your next rank permanent.</p>':''}${ready?button('advance-ask','Accept Rank '+(rank.rank+2),'aria-expanded="'+advanceAsk+'"'):`<p>${rank.rank+1===MAX_ACCEPTED_RANK?'You’ve reached the highest rank.':'Reach Level 15 to accept your next rank.'}</p>`}
  ${ready&&advanceAsk?`<p>Accepting the next rank resets your spendable XP, level and active arcade boosts. Keep all quizzes, mocks, training courses, badges and emulator progress. This is your choice.</p><p>${button('advance-confirm','Confirm rank and reset spendable XP','',true)} ${button('advance-cancel','Cancel')}</p>`:''}</section>`;
 }
 function renderPrestige(){
  const level=quizCredits.rankMeta?.prestige??0,target=prestigeXpTarget(level),balance=fieldRank(progress,bank.courses,quizCredits).earned,ready=isPrestigeReady(quizCredits)&&balance>=target&&level<3999;
  return `<section class="training-prestige" aria-labelledby="training-prestige-title"><h2 id="training-prestige-title">Prestige${level?' '+romanPrestige(level):''}</h2><p>Complete every quiz and quick mock, pass every full paper and reach the spendable XP target. Training XP counts towards the target, but courses don’t count towards the quiz and mock requirements.</p>
  ${level<3999?`<div class="training-course-meter"><strong>Prestige ${romanPrestige(level+1)}</strong><span>${balance.toLocaleString('en-GB')} / ${target.toLocaleString('en-GB')} XP</span></div><progress value="${Math.min(balance,target)}" max="${target}" aria-label="Spendable XP towards Prestige ${romanPrestige(level+1)}"></progress>`:'<p>Highest Prestige reached.</p>'}
  <p>${(quizCredits.requirements??[]).map(x=>x.done+'/'+x.total+' '+x.label).join(' · ')}</p><p role="status">${esc(prestigeNotice)}</p>${ready?button('prestige-ask','Start a new Prestige run','aria-expanded="'+prestigeAsk+'"'):''}
  ${prestigeAsk&&ready?`<div class="training-prestige-confirm"><p>This resets your quiz and mock runs, spendable XP, level and arcade state. It keeps your accepted rank, saved training, emulator progress, badges and shop unlocks. The previous run is archived on this device.</p><p>${button('rank-backup','Download rank backup')} ${button('prestige-confirm','Confirm reset and Prestige',libraryBusy?'disabled':'',true)} ${button('prestige-cancel','Cancel')}</p></div>`:''}</section>`;
 }
 function deskKit(){return renderDeskKit(quizCredits.rankMeta,fieldRank(progress,bank.courses,quizCredits))+renderParkedCar(quizCredits.rankMeta);}
 function paintRankBoard(){
  const hub=app.querySelector('.rw-hub .locker-shop-entry small');
  if(hub&&progress)hub.textContent=money(fieldRank(progress,bank.courses,quizCredits).earned);
  const desk=app.querySelector('[data-locker-desk]');
  if(desk){const html=deskKit();if(desk.innerHTML!==html)desk.innerHTML=html;}
  const board=app.querySelector('.training-profile-rank-layout .training-field-rank');
  if(board&&progress)board.outerHTML=renderFieldRank(progress,bank.courses,{open:true,...quizCredits,headerless:true});
  const status=app.querySelector('.training-prestige');
  if(status&&!prestigeAsk)status.outerHTML=renderPrestige();
  const next=app.querySelector('.training-advance');if(next&&!advanceAsk)next.outerHTML=renderAdvance();
 }
 async function awardSurprise(){
  const expected=savedSurprise(progress)?.surpriseRound;
  if(!expected||savedSurprise(progress)?.surpriseStrict||courseId!==SURPRISE_ID||getSession(progress,course())?.phase!=='complete'||disabled())return;
  const expectedEpoch=epoch;
  busy=true;surpriseNotice='Saving your 200 XP…';paint();
  try{
   const quizBank=await getRankQuizBank();
   if(!quizBank)throw Error('Your passes are saved. Reopen the round to claim 200 XP.');
   const result=await rankFileTransaction((saved,practice)=>{
    const c=savedSurprise(saved),session=c&&getSession(saved,c),credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice);
    if(!c||c.surpriseRound!==expected||!eligibleSurprise(c,session,checkSimulation))throw Error('That saved round is not ready to claim.');
    if(meta.surprisePaid===expected)return {credits,snapshot:saved};
    const before=fieldRank(saved,bank.courses,credits);
    const next={...meta,arcadeSeq:meta.arcadeSeq+1,arcadeEarned:legacyArcadeEarned(meta)+SURPRISE_XP,arcadeDelta:meta.arcadeDelta+SURPRISE_XP,surprisePaid:expected};
    const after=rankAfter(saved,bank.courses,credits,next,before),rankMeta=settleLevelWallet(next,before,after);
    if(!validRankCycle(rankMeta))throw Error('The XP could not be saved. Your completed tasks are kept.');
    return {practice:{...practice,rankMeta},revisionAdded:1,credits:{...credits,rankMeta},snapshot:saved,levelUp:after.level>before.level?after.level:null};
   });
   quizCredits=result.credits;onRankChange();
   if(epoch===expectedEpoch){progress=result.snapshot;if(result.levelUp)onLevelUp(result.levelUp);surpriseNotice=result.levelUp?'Level '+result.levelUp+' unlocked. Your XP carries over.':'';}
  }catch(e){if(epoch===expectedEpoch)surpriseNotice=e.message;}
  finally{busy=false;if(active())paint();}
 }
 async function openSurprise(){
  if(disabled())return;
  const prior=savedSurprise(state());
  if(prior&&getSession(state(),prior)?.phase!=='complete'){location.hash='#training/'+SURPRISE_ID+'/session';return;}
  const origin=epoch;
  busy=true;surpriseNotice='';paint();
  let c;
  try{
   c=createSurprise(bank.courses,prior,uniformDraw);
   await prepareTrainingSimulators(courseSimulatorIds(c),fetcher);
   if(c.lessons[0].tasks.some(t=>checkSimulation(t,createSimulation(t))))throw Error('A practice task was already solved. Try another round.');
  }catch(e){error=e.message;paint();return;}
  finally{busy=false;if(epoch===origin)paint();}
  if(epoch!==origin||!active())return;
  const fresh=structuredClone(progress);
  delete fresh.courses[SURPRISE_ID];
  if(fresh.activeCourseId===SURPRISE_ID)fresh.activeCourseId=null;
  const next=ensureSnapshot(startLesson(fresh,c,SURPRISE_LESSON),c);
  await commit(next,{destination:'#training/'+SURPRISE_ID+'/session'});
 }
 const surpriseRoute='#surprise',surprisePlay='#surprise/play';
 const rushSound=strictFeedback();
 let surpriseTick=false,forfeitAsk=false;
 const strictCourse=()=>savedStrictSurprise(state());
 const ended=(p,c)=>!!c?.surpriseFailed||getSession(p,c)?.phase==='complete';
 const strictSim={createSimulation,transitionSimulation,checkSimulation,controlsFor};
 const wallet=()=>fieldRank(progress,bank.courses,quizCredits).earned;
 const newTick=()=>`<div class="surprise-tick" role="status" aria-label="Task complete"><svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><circle cx="50" cy="50" r="43" stroke="#35e990" stroke-width="4"/><path d="M28 51l15 15 31-34" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>TASK COMPLETE</span></div>`;
 const surpriseSound=()=>`<button type="button" class="secondary" data-training-action="surprise-sound" aria-pressed="${!rushSound.muted}">${rushSound.muted?'♪ Sound off':'♪ Sound on'}</button>`;
 function strictEntry(){
  const saved=strictCourse(),playing=saved&&!ended(state(),saved),usable=strictPool(bank.courses).flat().length,hasWallet=Object.hasOwn(quizCredits,'rankMeta');
  return `<section class="surprise-console"><span class="training-kicker">FINDR / PRACTICAL CHALLENGE</span><h1>Surprise Me Challenge</h1>
  <p>Random hands-on tasks across FINDR and Test Lab emulators.</p>
  <div class="surprise-rules"><strong>One wrong menu ends the whole run.</strong><p>Finish every task to get your 100 XP back plus the prize. Fail or forfeit and you lose the 100 XP. Scrolling within the right menu is fine.</p></div>
  <p role="status"><strong>${hasWallet?wallet().toLocaleString()+' XP available':'XP balance unavailable'}</strong></p>
  ${playing?`<p><strong>Run in progress</strong> · Task ${getSession(state(),saved).index+1} of ${saved.lessons[0].tasks.length}. Your 100 XP is reserved.</p>${button('surprise-resume','Resume run','',true)}`:`<div class="surprise-choices" aria-label="Choose the number of challenges">${Object.entries(SURPRISE_PRIZES).map(([count,xp])=>`<button type="button" data-training-action="start-strict-surprise" data-count="${count}" ${disabled()||!hasWallet||wallet()<SURPRISE_STAKE||usable<Number(count)?'disabled':''}><b>${count}</b><small>questions</small><strong>+${xp} XP</strong></button>`).join('')}</div>${hasWallet&&wallet()<SURPRISE_STAKE?'<p>You need 100 spendable XP to start. <a href="#quizzes">Earn XP in Quizzes</a>.</p>':''}`}
  ${saved&&ended(state(),saved)?'<p><a href="#surprise/play">See your last result</a></p>':''}
  </section>`;
 }
 function strictLesson(c){
  if(!c)return strictEntry();
  const session=getSession(state(),c),prize=surprisePrize(c);
  if(!session)return strictEntry();
  if(c.surpriseFailed)return `<section class="surprise-console surprise-failed" role="status"><span class="training-kicker">SURPRISE ME</span><h1>Run ended</h1><p>${c.surpriseFailed==='forfeit'?'You forfeited the run.':'Wrong menu on task '+(session.index+1)+'.'} <strong>100 XP forfeited.</strong></p><a class="primary" href="${surpriseRoute}">Choose another run</a></section>`;
  if(session.phase==='complete')return `<section class="surprise-console"><span class="training-complete-mark" aria-hidden="true">✓</span><h1>Run complete</h1><p>All ${session.queue.length} tasks passed. <strong>+${prize} XP earned.</strong> Your 100 XP stake was returned.</p><p role="status">${esc(surpriseNotice)}</p><a class="primary" href="${surpriseRoute}">Play again</a></section>`;
  const task=currentTask(state(),c),attempt=currentAttempt(state(),c);
  return `<div class="surprise-game-bar"><a class="training-back" href="${surpriseRoute}">Surprise Me</a>${surpriseSound()}</div>
  <div class="training-lesson-meta"><strong>Task ${session.index+1} of ${session.queue.length}</strong><span>+${prize} XP if you clear every task</span></div>
  <progress class="surprise-progress" value="${session.index}" max="${session.queue.length}" aria-label="Practical challenges completed"></progress>
  <div class="training-task-heading" id="training-task" data-training-task-id="${esc(task.id)}"><span class="training-kicker">${esc(task.surpriseModel)}</span><h2>${esc(task.title||'Practical task')}</h2><p>${esc(task.prompt)}</p><p>Wrong menu = run over.</p></div>
  ${board(task,attempt.simulatorState||createSimulation(task))}
  <div class="surprise-game-bar">${forfeitAsk?'<strong>Forfeit this run and lose 100 XP?</strong>'+button('surprise-forfeit-yes','Forfeit 100 XP')+button('surprise-forfeit-no','Keep playing'):button('surprise-forfeit','Forfeit run')}</div>`;
 }
 async function startStrict(count){
  if(disabled()||detail!=='surprise-home'||!Object.hasOwn(SURPRISE_PRIZES,count))return;
  const token=epoch;
  busy=true;error='';surpriseNotice='';paint();
  try{
   const quizBank=await getRankQuizBank();if(!quizBank)throw Error('Your XP balance could not be opened. Nothing was charged.');
   const candidate=createStrictSurprise(strictPool(bank.courses),count,uniformDraw);
   await prepareTrainingSimulators(courseSimulatorIds(candidate),fetcher);
   await Promise.all(candidate.lessons[0].tasks.map(async task=>{
    try{await strictPlan(task,strictSim);}catch{throw Error('A practical could not be loaded. Nothing was charged. Try another run.');}
   }));
   if(epoch!==token||!active())return;
   const result=await rankFileTransaction((saved,practice)=>{
    const c=savedStrictSurprise(saved),credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice);
    if(c&&!ended(saved,c))throw Error('You already have a run in progress. Reopen Surprise Me to resume.');
    if(fieldRank(saved,bank.courses,credits).earned<SURPRISE_STAKE)throw Error('You need 100 spendable XP. Nothing was charged.');
    const fresh=structuredClone(saved);delete fresh.courses[STRICT_SURPRISE_ID];
    if(fresh.activeCourseId===STRICT_SURPRISE_ID)fresh.activeCourseId=null;
    const next=ensureSnapshot(startLesson(fresh,candidate,SURPRISE_LESSON),candidate);
    const rankMeta={...meta,arcadeSeq:meta.arcadeSeq+1,arcadeEarned:legacyArcadeEarned(meta),arcadeDelta:meta.arcadeDelta-SURPRISE_STAKE};
    if(!validRankCycle(rankMeta))throw Error('Your XP stake could not be saved. Nothing was charged.');
    return {progress:next,practice:{...practice,rankMeta},added:1,revisionAdded:1};
   });
   progress=await store.load();quizCredits=revisionRankCredits(result.practice,quizBank);onRankChange();
   if(epoch===token&&active())location.hash=surprisePlay;
  }catch(e){if(epoch===token)error=e.message;}
  finally{busy=false;paint();}
 }
 async function playStrict(key,forfeit=false){
  const c=strictCourse(),session=c&&getSession(state(),c);if(disabled()||detail!=='surprise-play'||!session||ended(state(),c))return;
  const task=currentTask(state(),c),before=currentAttempt(state(),c)?.simulatorState||createSimulation(task),after=forfeit?before:transitionSimulation(task,before,key);
  if(!forfeit&&same(before,after))return;
  const token=epoch,origin=location.hash,pass=!forfeit&&checkSimulation(task,after);
  const baseState=state().courses[STRICT_SURPRISE_ID];
  busy=true;error='';forfeitAsk=false;
  if(active()){const page=app.querySelector('.training-page');if(page)page.dataset.trainingSaving='true';app.querySelectorAll('[data-training-key],[data-training-action="surprise-forfeit-yes"]').forEach(el=>{el.disabled=true;});}
  try{
   const correct=!forfeit&&(pass||await strictMove(task,before,after,key,strictSim));
   const quizBank=pass&&session.index===session.queue.length-1?await getRankQuizBank():null;
   if(pass&&session.index===session.queue.length-1&&!quizBank)throw Error('XP could not be saved. Your run is kept; try the last press again.');
   const result=await rankFileTransaction((saved,practice)=>{
    const current=savedStrictSurprise(saved);
    if(!current||!same(baseState,saved.courses[STRICT_SURPRISE_ID]))throw Error('This run changed in another tab. Open saved progress to continue.');
    if(!correct){
     const next=structuredClone(saved);next.courses[STRICT_SURPRISE_ID].courseRevisions['1'].surpriseFailed=forfeit?'forfeit':'wrong-menu';
     return {progress:next,added:1};
    }
    const next=pass?ensureSnapshot(nextTask(recordAttempt(saved,current,{simulatorState:after,verify:checkSimulation}),current),current):saveSimulatorState(saved,current,after);
    if(!pass||getSession(next,current)?.phase!=='complete')return {progress:next,added:1};
    if(!eligibleSurprise(current,getSession(next,current),checkSimulation))throw Error('The finished run could not be verified.');
    const credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice),rank=fieldRank(saved,bank.courses,credits),prize=surprisePrize(current);
    if(meta.surpriseChallengePaid===current.surpriseRound||meta.surprisePaid===current.surpriseRound)throw Error('This run’s reward is already saved.');
    const award={...meta,arcadeSeq:meta.arcadeSeq+1,arcadeEarned:legacyArcadeEarned(meta)+prize,arcadeDelta:meta.arcadeDelta+SURPRISE_STAKE+prize,surpriseChallengePaid:current.surpriseRound};
    const afterRank=rankAfter(next,bank.courses,credits,award,rank),rankMeta=settleLevelWallet(award,rank,afterRank);
    if(!validRankCycle(rankMeta))throw Error('Your reward could not be saved. Try the final press again.');
    return {progress:next,added:1,practice:{...practice,rankMeta},revisionAdded:1,levelUp:afterRank.level>rank.level?afterRank.level:null};
   });
   progress=await store.load();
   if(result.practice){quizCredits=revisionRankCredits(result.practice,quizBank);onRankChange();}
   if(epoch!==token||location.hash!==origin)return;
   rushSound.play(!correct?'fail':pass?'pass':'tick');
   if(pass){
    surpriseTick=true;app.insertAdjacentHTML('beforeend',newTick());
    await new Promise(resolve=>setTimeout(resolve,globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches?150:380));
    surpriseTick=false;
    if(epoch===token&&result.levelUp){surpriseNotice='Level '+result.levelUp+' unlocked. Your XP carries over.';onLevelUp(result.levelUp);}
   }
  }catch(e){if(epoch===token){error=e.message;progress=await store.load().catch(()=>progress);}}
  finally{
   busy=false;paint();
   if(epoch===token&&location.hash===origin){
    if(pass){const heading=app.querySelector('#training-task');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'});}}
    else if(key){const control=[...app.querySelectorAll('[data-training-key]:not([disabled])')].find(x=>x.dataset.trainingKey===key);control?.focus({preventScroll:true});}
   }
  }
 }
 const arcadeBadges=(progress,meta)=>panelBadgeIds(builtIns(),c=>retainedBadgeAt(progress,c,meta?.badges)!==null);
 async function playXp(draw,{freeOnly=false}={}){
  if(detail!=='profile'||typeof draw!=='function')throw Error('This XP action is not available.');
  const expected=quizCredits.rankMeta?.season??'',expectedRank=quizCredits.rankMeta?.rank??0,restoreEpoch=quizCredits.rankMeta?.restoreEpoch;
  const quizBank=await getRankQuizBank();
  if(!quizBank)throw Error('FINDR could not read your XP. Try again after the app loads.');
  const result=await rankFileTransaction((saved,practice)=>{
   const credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice);
   if(meta.restoreEpoch!==restoreEpoch||meta.season!==expected||(meta.rank??0)!==expectedRank)throw Error('Your rank changed. Reopen your Training Profile.');
   const rank=fieldRank(saved,bank.courses,credits),balance=rank.earned;
   if(freeOnly&&!(meta.freeSpins>0))throw Error('No free spins left. No XP was spent.');
   if(!(meta.freeSpins>0)&&balance<ARCADE_STAKE)throw Error(`You need ${ARCADE_STAKE} XP. Complete a lesson or practise a quiz to earn more.`);
   const badges=arcadeBadges(saved,meta),regularBp=regularMatchBp(badges);
   const bombBp=meta.freeSpins>0?0:arcadeBombBp(meta.arcadeDrySpins,rank.rank,rank.cleared,meta.arcadeLessonAnchor);
   const drawn=slotResult(draw,meta.logoOddsCount??0,meta.arcadeWinStreak===5,badges,bombBp),{kind,panelId}=drawn;
   const {stake,freeSpin,freeSpins,freeAward}=arcadeFreeSpinTerms(drawn,meta.freeSpins??0);
   const reward=freeSpin?freeSpinXP:xp=>xp;
   const {missed:detectorMisses,drop:detectorDrop}=detectorRoll(meta.detectorMisses??0,draw,reward);
   const pickups=toolScatter(draw,drawn.pickup);
   const roll={...drawn,stake,pickups};
   const newBonus=kind==='logo'&&(!meta.walk||meta.walk.claimed&&rank.level>(meta.walk.level??1));
   const retryBonus=kind==='logo'&&!newBonus&&!!meta.walk?.unlocked&&!meta.walk.claimed&&(meta.walk.trial?.phase==='failed'||!meta.walk.trial&&!(meta.walk.deadline>Date.now()));
   const rightBoost=kind==='right-logo';
   const basic=settleArcadeSpin(kind,panelId,meta.boost??0,meta.boost5??0,rightBoost);
   const caught=rightBoost?2:kind==='catch'?1:0,catchXP=reward(Array.from({length:caught},()=>500+uniformDraw(251)).reduce((a,b)=>a+b,0)),sackPaid=kind==='logo'?(meta.collectorXP??0):0;
   const toolXP=reward(pickups.length*200);
   const collectorXP=(kind==='logo'?0:(meta.collectorXP??0) +catchXP)+toolXP+(detectorDrop?.total??0);
   const collectorCount=(kind==='logo'?0:(meta.collectorCount??0) +caught)+pickups.length+(detectorDrop?.keep.length??0);
   const logoOddsCount=kind==='logo'?0:Math.min(69,(meta.logoOddsCount??0)+(rightBoost?2:kind==='catch'?1:0));
   // The bag is existing XP, not a new spin prize. Don’t discount it twice.
   const spinXP=freeSpin&&['logo','pair','combo'].includes(kind)?0:reward(basic.paid);
   const paid=freeAward?stake:spinXP+sackPaid;
   const bombLoss=kind==='bomb'?Math.min(1000,Math.max(0,balance-stake)):0;
   const delta=paid-stake-bombLoss;
   const arcadeDrySpins=Math.min(48,(rank.cleared===meta.arcadeLessonAnchor?(meta.arcadeDrySpins??0):0)+(freeSpin?0:1));
   const nextBombBp=freeSpins>0?0:arcadeBombBp(arcadeDrySpins,rank.rank,rank.cleared,rank.cleared);
   const settled={...basic,paid,bombLoss,nextBombBp,catchXP,toolXP,sackPaid,collectorXP,collectorCount,logoOddsCount,freeSpin,freeSpins,freeAward,detectorMisses,detectorDrop,regularBp};
   const arcadeWinStreak=settled.paid>stake?Math.min(5,(meta.arcadeWinStreak??0)+1):0;
   const arcadeClaimSpins=Math.min(ARCADE_CLAIM_SPINS,(meta.arcadeClaimSpins??0)+(freeSpin?0:1));
   const next={...meta,arcadeClaimSpins,arcadeDrySpins,arcadeLessonAnchor:rank.cleared,arcadeWinStreak,freeSpins,detectorMisses,arcadeSeq:meta.arcadeSeq+1,arcadeDelta:meta.arcadeDelta+delta,boost:settled.boost,boost5:settled.boost5,collectorXP,collectorCount,logoOddsCount,arcadeEarned:legacyArcadeEarned(meta)+delta,...((newBonus||retryBonus)?{walk:{unlocked:true,claimed:false,deadline:0,level:newBonus?rank.level:meta.walk.level}}:{})};
   const after=rankAfter(saved,bank.courses,credits,next,rank);
   const rankMeta=settleLevelWallet(next,rank,after);
   if(!validRankCycle(rankMeta))throw Error('This run can’t save another arcade result.');
   const following=fieldRank(saved,bank.courses,{...credits,rankMeta});
   return {practice:{...practice,rankMeta},revisionAdded:1,balance:following.earned,roll,arcadeWinStreak,newBonus,retryBonus,rightBoost,levelUp:following.level>rank.level?following.level:null,...settled,snapshot:saved,credits:{...credits,rankMeta}};
  });
  quizCredits=result.credits;
  progress=result.snapshot;
  return {balance:result.balance,bombLoss:result.bombLoss,nextBombBp:result.nextBombBp,arcadeClaimSpins:result.credits.rankMeta.arcadeClaimSpins,roll:result.roll,arcadeWinStreak:result.arcadeWinStreak,logoOddsCount:result.logoOddsCount,newBonus:result.newBonus,retryBonus:result.retryBonus,paid:result.paid,boost:result.boost,boost5:result.boost5,rightBoost:result.rightBoost,multiplier:result.multiplier,levelUp:result.levelUp,catchXP:result.catchXP,toolXP:result.toolXP,sackPaid:result.sackPaid,collectorXP:result.collectorXP,collectorCount:result.collectorCount,freeSpin:result.freeSpin,freeSpins:result.freeSpins,freeAward:result.freeAward,detectorMisses:result.detectorMisses,detectorDrop:result.detectorDrop,regularBp:result.regularBp};
 }
 async function claimArcadeXP(){
  if(detail!=='profile'||!active())throw Error('Open the arcade to claim your boost.');
  const expected=quizCredits.rankMeta?.season??'',expectedRank=quizCredits.rankMeta?.rank??0,restoreEpoch=quizCredits.rankMeta?.restoreEpoch;
  const quizBank=await getRankQuizBank();
  if(!quizBank)throw Error('FINDR could not read your XP. Try again.');
  const result=await rankFileTransaction((saved,practice)=>{
   const credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice);
   if(meta.restoreEpoch!==restoreEpoch||meta.season!==expected||(meta.rank??0)!==expectedRank)throw Error('Your rank changed. Reopen your profile.');
   const before=fieldRank(saved,bank.courses,credits);
   if(meta.arcadeClaimSpins!==ARCADE_CLAIM_SPINS)return {practice,revisionAdded:0,claimed:0,spins:meta.arcadeClaimSpins??0,balance:before.earned,snapshot:saved};
   const reward=arcadeClaimReward(before.rank);
   const next={...meta,arcadeClaimSpins:0,arcadeSeq:meta.arcadeSeq+1,arcadeDelta:meta.arcadeDelta+reward,arcadeEarned:legacyArcadeEarned(meta)+reward};
   const after=rankAfter(saved,bank.courses,credits,next,before),rankMeta=settleLevelWallet(next,before,after);
   if(!validRankCycle(rankMeta))throw Error('Could not save the boost. No XP changed.');
   return {practice:{...practice,rankMeta},revisionAdded:1,claimed:reward,spins:0,balance:after.earned,levelUp:after.level>before.level?after.level:null,snapshot:saved};
  });
  quizCredits=revisionRankCredits(result.practice,quizBank);progress=result.snapshot;
  return result;
 }
 const caseSkinsById=new Map(CASE_SKINS.map(item=>[item.id,item]));
 async function openCosmeticCase(caseId){
  if(!active()||!caseRoute||detail!=='profile')throw Error('Open the Case Locker first.');
  const expected=quizCredits.rankMeta?.season??'',rank=quizCredits.rankMeta?.rank??0,restoreEpoch=quizCredits.rankMeta?.restoreEpoch;
  const quizBank=await getRankQuizBank();
  if(!quizBank)throw Error('FINDR could not read your XP. No XP was spent.');
  const result=await rankFileTransaction((saved,practice)=>{
   const meta=rankCycle(practice),credits=revisionRankCredits(practice,quizBank);
   if(meta.season!==expected||(meta.rank??0)!==rank||meta.restoreEpoch!==restoreEpoch)throw Error('Your rank changed. Reopen the Case Locker.');
   const locker=readLocker(meta),before=fieldRank(saved,bank.courses,credits);
   const reward=drawCaseReward(caseId,locker.owned,Math.random,uniformDraw);
   if(!reward)throw Error('You already own every skin in this case. No XP was spent.');
   const item=caseSkinsById.get(reward.id);
   if(!item||!Number.isSafeInteger(reward.cost)||reward.cost<1)throw Error('This case is not available.');
   if(before.earned<reward.cost)throw Error('Not enough spendable XP. Nothing was spent.');
   const next={...meta,locker:{...locker,owned:[...locker.owned,item.id],equipped:{...locker.equipped,[item.slot]:item.id}},arcadeSeq:meta.arcadeSeq+1,arcadeDelta:meta.arcadeDelta-reward.cost,arcadeEarned:legacyArcadeEarned(meta)};
   if(!validRankCycle(next))throw Error('This case could not be saved.');
   return {practice:{...practice,rankMeta:next},revisionAdded:1,snapshot:saved,reward};
  });
  progress=result.snapshot;quizCredits=revisionRankCredits(result.practice,quizBank);applyLocker(quizCredits.rankMeta);paintRankBoard();onRankChange();
  return result.reward;
 }
 const arenaPropLabel=(_item,kind)=>kind==='blade'?'Prism display blade':'Stock Glow';
 function renderRoom(){
  if(room)return;
  const locker=readLocker(quizCredits.rankMeta),owned=locker.owned.map(id=>LOCKER_ITEMS[id]).filter(Boolean);
  const paint=owned.filter(i=>i.slot==='casepaint'||i.slot==='range'),blades=owned.filter(i=>i.slot==='caseblade');
  const current=locker.equipped.casepaint??locker.equipped.range??'',currentBlade=locker.equipped.caseblade??'';
  app.innerHTML=`<section class="findr-fps-area" aria-labelledby="findr-fps-heading"><nav aria-label="Arena navigation"><a href="#training/@profile">Training Profile</a> · <a href="#training/@profile/cases">Skin Cases</a> · <a href="#training/@profile/classic-range">Classic Pulse Arena</a></nav><header><p>FINDR / AFTER HOURS</p><h1 id="findr-fps-heading">Pulse Arena 3D</h1><p>Walk the room and light up hovering targets. Practise free, or try your unlocked finishes.</p></header><div class="findr-fps-loadout"><label>Hold <select data-fps-prop><option value="projector">Pulse projector</option><option value="blade">Display blade</option></select></label> <label>Projector finish <select data-fps-paint><option value="">Stock Glow</option>${paint.map(i=>'<option value="'+esc(i.id)+'" '+(i.id===current?'selected':'')+'>'+esc(i.name)+'</option>').join('')}</select></label> <label>Blade finish <select data-fps-blade><option value="">Prism display blade</option>${blades.map(i=>'<option value="'+esc(i.id)+'" '+(i.id===currentBlade?'selected':'')+'>'+esc(i.name)+'</option>').join('')}</select></label></div><div data-fps-host></div></section>`;
  const chosen=()=>app.querySelector('[data-fps-prop]')?.value==='blade'?'blade':'projector';
  room=mountTargetRoom(app.querySelector('[data-fps-host]'),{getProp:chosen,onPropChange:held=>{const select=app.querySelector('[data-fps-prop]');if(select)select.value=held;},getPaint:held=>{
   const kind=held??chosen(),id=app.querySelector(kind==='blade'?'[data-fps-blade]':'[data-fps-paint]')?.value,item=LOCKER_ITEMS[id];
   return item??{ink:kind==='blade'?'#baf3e7':'#5eefff',surface:'#142637',name:arenaPropLabel(item,kind)};
  }});
  for(const el of app.querySelectorAll('[data-fps-prop],[data-fps-paint],[data-fps-blade]'))el.addEventListener('change',()=>room?.refresh());
 }
 function leaveNewArcade(){
  relay.leave();relayRoute=false;workshopRoute=false;
  cases.leave();room?.destroy();room=null;caseRoute=false;arenaRoute=false;
 }
 async function buyShopItem(change){
  if(detail!=='profile'||!active()||change.type==='break'&&!Object.hasOwn(SHOP_ITEMS,change.id))throw Error('This item is not available.');
  const expected=quizCredits.rankMeta?.season??'',expectedRank=quizCredits.rankMeta?.rank??0,epoch=quizCredits.rankMeta?.restoreEpoch;
  const quizBank=await getRankQuizBank();
  if(!quizBank)throw Error('FINDR could not read your XP. Nothing was spent.');
  const result=await rankFileTransaction((saved,practice)=>{
   const credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice);
   if(meta.restoreEpoch!==epoch||meta.season!==expected||(meta.rank??0)!==expectedRank)throw Error('Your rank changed. Reopen the shop.');
   const before=fieldRank(saved,bank.courses,credits);
   const {cost,locker}=change.type==='break'?{cost:SHOP_ITEMS[change.id].cost}:lockerChange(meta,change,before.earned);
   if(before.earned<cost)throw Error('Not enough spendable XP. Nothing was spent.');
   const rankMeta={...meta,...(locker?{locker}:{}),...(cost?{arcadeSeq:meta.arcadeSeq+1,arcadeEarned:legacyArcadeEarned(meta),arcadeDelta:meta.arcadeDelta-cost}:{})};
   if(!validRankCycle(rankMeta))throw Error('This purchase could not be saved.');
   return {practice:{...practice,rankMeta},revisionAdded:1,snapshot:saved,credits:{...credits,rankMeta}};
  });
  quizCredits=result.credits;progress=result.snapshot;
  applyLocker(quizCredits.rankMeta);
  const visibleRelay=app.querySelector('.rw-page > .rw-machine');
  if(visibleRelay){
   const balance=fieldRank(progress,bank.courses,quizCredits).earned;
   if(quizCredits.rankMeta.relay?.status==='open')visibleRelay.querySelector('[data-rw-balance]').textContent=money(balance);
   else {visibleRelay.outerHTML=renderRelay(balance,quizCredits.rankMeta.relay);relay.autostart();}
  }
  arcade.update(fieldRank(progress,bank.courses,quizCredits).earned,quizCredits.rankMeta.boost??0,quizCredits.rankMeta.boost5??0);
  paintRankBoard();onRankChange();
 }
 const walkState=()=>quizCredits.rankMeta?.walk;
 const money=n=>n.toLocaleString('en-GB')+' XP';
 let bonusDialog=null,bonusTimer=0,bonusBusy=false,bonusError='',confirmedQuit=false,trialReady=false;
 const bonusCurrent=()=>validBonusTrial(walkState()?.trial)?walkState().trial:null;
 const bonusPool=mode=>mode==='easy'?surprisePool(bank.courses):strictPool(bank.courses);
 const bonusTask=(run,index=run.index)=>bonusPool(run.mode).flat().find(row=>row.task.id===run.taskIds[index]);
 const bonusSnapshot=(run,task)=>run.keys.reduce((snapshot,key)=>transitionSimulation(task,snapshot,key),createSimulation(task));
 const trialOpen=()=>bonusDialog?.open&&bonusDialog.isConnected;
 function bonusSummary(){
  const walk=walkState(),run=bonusCurrent();
  const message=walk?.claimed?'Bonus cleared'+(run?.phase==='paid'?' · '+money(bonusPrize(run.mode,run.index))+' awarded':'')+'. Reach a new level and match three FINDR logos to play again.':
   !walk?.unlocked?'Match three FINDR logos to unlock the Bonus Lab.':
   run?.phase==='failed'?'Match three FINDR logos again to unlock another attempt.':'Easy: 2 tasks for 5,000 XP. Hard: bank 10,000 XP or play on for up to 40,000 XP.';
  return `<section class="findr-walk-bonus" aria-labelledby="findr-walk-bonus-heading"><div class="findr-walk-bonus__heading"><h2 id="findr-walk-bonus-heading">Bonus Lab</h2></div><p>${message}</p>${walk?.unlocked&&!walk.claimed&&run?.phase!=='failed'?button('trial-open',run?'Resume Bonus Lab':'Choose bonus difficulty','',true):''}</section>`;
 }
 function closeTrial(){
  if(bonusTimer)clearInterval(bonusTimer);bonusTimer=0;
  if(bonusDialog){const dialog=bonusDialog;bonusDialog=null;if(dialog.open)dialog.close();dialog.remove();}
  confirmedQuit=false;bonusError='';trialReady=false;
  if(active()&&detail==='profile'){
   const host=app.querySelector('.training-walk-host');if(host){host.innerHTML=bonusSummary();(host.querySelector('button')||host.querySelector('h2'))?.focus({preventScroll:true});}
  }
 }
 async function writeTrial(action,run,data={}){
  const expected=walkState(),profile=quizCredits.rankMeta,token=epoch;
  const quizBank=await getRankQuizBank();if(!quizBank)throw Error('Could not open your XP balance. Nothing was changed.');
  const result=await rankFileTransaction((saved,practice)=>{
   const credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice),walk=meta.walk,now=Date.now();
   if(meta.season!==profile?.season||meta.restoreEpoch!==profile?.restoreEpoch||meta.rank!==profile?.rank||!walk?.unlocked||walk.claimed||!same(walk,expected))throw Error('This bonus changed in another tab. Reopen your Training Profile.');
   const nextRun=action==='open'?newChoice(crypto.randomUUID(),now):stepBonus(run,action,now,data);
   if(!validBonusTrial(nextRun))throw Error('Could not save this bonus step.');
   if(nextRun===run)return {credits,run};
   const prize=nextRun.phase==='paid'?bonusPrize(nextRun.mode,nextRun.index):0;
   const next={...meta,walk:{...walk,trial:nextRun,deadline:nextRun.deadline,claimed:!!prize}};
   let levelUp=0,rankMeta=next;
   if(prize){
    const before=fieldRank(saved,bank.courses,credits);
    Object.assign(next,{arcadeSeq:meta.arcadeSeq+1,arcadeEarned:legacyArcadeEarned(meta),arcadeDelta:meta.arcadeDelta+prize,bonusProgress:(meta.bonusProgress??0)+Math.min(Math.max(0,(before.marks[before.index+1]??before.levelXP)-before.levelXP),Math.floor(bonusLevelAward(before)*prize/10000))});
    const after=rankAfter(saved,bank.courses,credits,next,before);
    levelUp=after.level>before.level?after.level:0;rankMeta=settleLevelWallet(next,before,after);
   }
   if(!validRankCycle(rankMeta))throw Error('The bonus could not be saved. Your wallet is unchanged.');
   return {practice:{...practice,rankMeta},revisionAdded:1,credits:{...credits,rankMeta},run:nextRun,levelUp};
  });
  if(token!==epoch)return result.run;
  quizCredits=result.credits;
  if(result.run.phase==='paid'){
   paintRankBoard();onRankChange();
   const meta=quizCredits.rankMeta;arcade.update(fieldRank(progress,bank.courses,quizCredits).earned,meta.boost??0,meta.boost5??0,meta.freeSpins??0);
   pendingTrialLevel=Math.max(pendingTrialLevel,result.levelUp??0);
  }
  return result.run;
 }
 let pendingTrialLevel=0;
 function renderTrial({focus,key}={}){
  if(!trialOpen())return;
  const r=bonusCurrent();
  const btn=(a,text,main=false)=>button('trial-'+a,text,'',main);
  const cancel=confirmedQuit?'<p>End this bonus run? You’ll forfeit any unbanked prize, not your wallet XP.</p>'+btn('confirm-quit','End bonus')+btn('keep','Keep playing',true):btn('quit','End bonus');
  let frame='',label='BONUS LAB';
  if(!r||r.phase==='loading'){
   frame='<p role="status">Getting the real panel simulators ready…</p>';
   if(bonusError)frame+=btn('load','Retry loading',true);
  }
  if(r?.phase==='choose'){
   label='CHOOSE YOUR BONUS';
   frame=`<p>You have 5 seconds to choose. If time runs out, Easy starts automatically.</p><div class="findr-trial-timer" role="timer" aria-label="Time to choose" data-bonus-clock></div><div class="findr-trial-choices">${btn('easy','<b>Easy</b><strong>5,000 XP</strong><small>2 tasks · 60 seconds</small>',true)}${btn('hard','<b>Hard</b><strong>10,000 to 40,000 XP</strong><small>Wrong menu ends the run</small>')}</div>`;
  }
  if(r?.phase==='play'&&!trialReady)frame='<p role="status">Getting the saved panel simulator ready…</p>'+ (bonusError?btn('load','Retry loading',true):'');
  if(r?.phase==='play'&&trialReady){
   const selected=bonusTask(r),task=selected?.task;
   label=r.mode==='easy'?'EASY BONUS':'HARD BONUS';
   const timer=r.mode==='easy'?'<div class="findr-trial-timer" role="timer" aria-label="Time left" data-bonus-clock></div>':'';
   frame=`${timer}<p><strong>Task ${r.index+1} of ${r.target}</strong> · ${money(bonusPrize(r.mode,r.target))} at ${r.target} correct</p><progress value="${r.index}" max="${r.target}" aria-label="Bonus tasks completed"></progress>${task?`<header class="findr-trial-task-preview" data-bonus-task="${esc(task.id)}"><div><span class="training-kicker">${esc(selected.model)}</span><h3 tabindex="-1">${esc(task.title||'Practical task')}</h3><p>${esc(task.prompt)}</p><p>${r.mode==='hard'?'One wrong menu forfeits the unbanked bonus.':'You can correct a wrong menu while there’s time.'}</p></div>${bonusPanelPhoto(task,selected.model)}</header>${board(task,bonusSnapshot(r,task))}`:'<p>This simulator is not available. Reopen the bonus when it is installed.</p>'}${cancel}`;
  }
  if(r?.phase==='checkpoint'){
   label='BANK OR DOUBLE?';
   frame=`<p><strong>${r.index} tasks passed.</strong> Bank ${money(bonusPrize('hard',r.index))} now, or go for ${money(bonusPrize('hard',r.index+5))} with five more correct tasks.</p><p>One wrong menu on the next five forfeits this bonus prize. It won’t touch your wallet.</p><div class="findr-trial-choices">${btn('bank','Bank '+money(bonusPrize('hard',r.index)),true)}${btn('double','Go for '+money(bonusPrize('hard',r.index+5)))}</div>`;
  }
  if(r?.phase==='paid'){
   label='BONUS CLEARED';
   frame=`<p class="findr-trial-success"><strong>+${money(bonusPrize(r.mode,r.index))} banked!</strong></p><p>${r.index} tasks passed. Your XP is saved.</p>${btn('close','Back to Arcade',true)}`;
  }
  if(r?.phase==='failed'){
   label='RUN ENDED';
   frame=`<p>${r.reason==='time'?'Time ran out.':r.reason==='wrong'?'Wrong menu. Your unbanked prize was forfeited.':'You ended this bonus run.'} Your wallet XP is unchanged.</p><p>Match three FINDR logos to try another bonus.</p>${btn('close','Back to Arcade',true)}`;
  }
  const outer=bonusDialog.querySelector('.findr-trial-inner');
  outer.innerHTML=`<header class="findr-trial-head"><h2 id="findr-trial-title" tabindex="-1">${label}</h2>${r?.phase==='choose'||r?.phase==='paid'||r?.phase==='failed'?'':btn('close','Back to Arcade')}</header><p data-bonus-notice role="alert">${esc(bonusError)}</p>${frame}`;
  updateTrialClock();
  if(key){
   ([...outer.querySelectorAll('[data-training-key]:not([disabled])')].find(el=>el.dataset.trainingKey===key)||outer.querySelector('.training-panel'))?.focus({preventScroll:true});
  }else if(focus){
   (outer.querySelector('[data-bonus-task] h3')||outer.querySelector('button')||outer.querySelector('h2'))?.focus({preventScroll:true});
  }
 }
 async function loadTrial(run,hydrate=false){
  const token=epoch;
  const rows=hydrate?run.taskIds.map(id=>bonusPool(run.mode).flat().find(row=>row.task.id===id)):
   createStrictSurprise(bonusPool(run.mode),run.mode==='easy'?5:15,uniformDraw).lessons[0].tasks.slice(0,run.mode==='easy'?run.target:15).map(task=>({task}));
  if(rows.some(x=>!x))throw Error('The installed simulator for this bonus is missing.');
  await prepareTrainingSimulators([...new Set(rows.map(row=>row.task.simulator.id))],fetcher);
  if(run.mode==='hard')await Promise.all(rows.map(row=>strictPlan(row.task,strictSim)));
  else if(rows.some(({task})=>checkSimulation(task,createSimulation(task))))throw Error('One of these tasks could not be started safely.');
  if(token!==epoch||!trialOpen())return;
  trialReady=true;
  if(!hydrate)await writeTrial('ready',run,{ids:rows.map(r=>r.task.id)});
 }
 function updateTrialClock(){
  if(!trialOpen())return;
  const r=bonusCurrent(),timer=bonusDialog.querySelector('[data-bonus-clock]');
  if(!timer||!r)return;
  const left=Math.max(0,Math.ceil((r.deadline-Date.now())/1000));
  timer.textContent=r.phase==='choose'?String(left):Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  bonusDialog.toggleAttribute('data-final',left<=10);
  if(!left&&!bonusBusy&&!bonusError)queueMicrotask(()=>{if(trialOpen()&&!bonusBusy)void runTrial(r.phase==='choose'?'easy':'expire');});
 }
 async function openTrial(){
  if(trialOpen()||bonusBusy||detail!=='profile'||!walkState()?.unlocked||walkState().claimed||bonusCurrent()?.phase==='failed')return;
  bonusBusy=true;bonusError='';trialReady=false;
  const dialog=document.createElement('dialog');
  dialog.className='findr-trial-dialog';dialog.setAttribute('aria-labelledby','findr-trial-title');
  dialog.innerHTML='<div class="findr-trial-inner"><p role="status">Opening the Bonus Lab…</p></div>';
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(!bonusBusy&&bonusCurrent()?.phase!=='choose')finishTrialView();});
  dialog.addEventListener('close',()=>{if(dialog===bonusDialog)closeTrial();});
  app.append(dialog);bonusDialog=dialog;dialog.showModal();
  try{
   let r=bonusCurrent()||await writeTrial('open',null);
   if(!trialOpen())return;
   if(r.phase==='choose'&&Date.now()>=r.deadline)r=await writeTrial('choose',r,{mode:'easy'});
   if(r.phase==='loading'){renderTrial();await loadTrial(r);}
   else if(r.phase==='play')await loadTrial(r,true);
  }catch(e){bonusError=e.message;}
  finally{bonusBusy=false;if(trialOpen()){renderTrial({focus:true});bonusTimer=setInterval(updateTrialClock,100);}}
 }
 function finishTrialView(){
  const level=pendingTrialLevel;pendingTrialLevel=0;closeTrial();
  if(level&&active()&&detail==='profile')onLevelUp(level);
 }
 async function runTrial(action,key){
  if(action==='open'){rushSound.prime();await openTrial();return;}
  if(!trialOpen()||bonusBusy)return;
  if(action==='close'){finishTrialView();return;}
  if(action==='keep'||action==='quit'){confirmedQuit=action==='quit';renderTrial({focus:true});return;}
  const run=bonusCurrent();if(!run)return;
  const pressedAt=Date.now();
  bonusBusy=true;bonusError='';
  let requestedFocus=true,repeatKey=null;
  try{
   let next;
   if(action==='easy'||action==='hard'){
    if(run.phase!=='choose')return;
    const chosen=await writeTrial('choose',run,{mode:action,pressedAt});renderTrial();await loadTrial(chosen);
   }else if(action==='load')await loadTrial(run,run.phase==='play');
   else if(action==='key'&&run.phase==='play'&&trialReady){
    const {task}=bonusTask(run)||{};
    if(!task)return;
    const before=bonusSnapshot(run,task),control=controlsFor(task,before).find(c=>c.id===key);
    if(!control||control.disabled)return;
    const after=transitionSimulation(task,before,key);
    if(same(before,after))return;
    const pass=checkSimulation(task,after),correct=run.mode==='easy'||pass||await strictMove(task,before,after,key,strictSim);
    next=await writeTrial('key',run,{key,pass,correct,pressedAt});
    rushSound.play(next.phase==='failed'?'fail':pass?'pass':'tick');
    if(next.phase==='play'&&next.index===run.index){requestedFocus=false;repeatKey=key;}
   }else{
    const mapped=action==='confirm-quit'?'quit':action;
    if(mapped==='quit'&&!confirmedQuit)return;
    if(mapped==='double'&&!trialReady)await loadTrial(run,true);
    next=await writeTrial(mapped,run);
    if(next.phase==='failed')rushSound.play('fail');
   }
  }catch(e){bonusError=e.message;}
  finally{confirmedQuit=false;bonusBusy=false;if(trialOpen()){renderTrial({focus:requestedFocus,key:repeatKey});}}
 }
 let workshopRoute=false,relayRoute=false;
 const workshop=createWorkshop({app,active:()=>active()&&workshopRoute,balance:()=>fieldRank(progress,bank.courses,quizCredits).earned,locker:()=>readLocker(quizCredits.rankMeta),purchase:buyShopItem});
 const relay=createRelay({app,current:()=>quizCredits.rankMeta?.relay,transaction:async command=>{
  const token=epoch,expected=quizCredits.rankMeta??{};
  const quizBank=await getRankQuizBank();
  if(!quizBank||!relayRoute||token!==epoch)throw Error('Reopen Relay Works to read your XP.');
  const result=await rankFileTransaction((saved,practice)=>{
   const credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice);
   if(meta.restoreEpoch!==expected.restoreEpoch||meta.season!==(expected.season??'')||(meta.rank??0)!==(expected.rank??0))throw Error('Rank changed. Reopen Relay Works.');
   const before=fieldRank(saved,bank.courses,credits);
   const {receipt,delta}=settleRelay(meta.relay,command,before.earned,meta.arcadeSeq+1,uniformDraw);
   const next={...meta,relay:receipt,arcadeSeq:meta.arcadeSeq+1,arcadeDelta:meta.arcadeDelta+delta,arcadeEarned:legacyArcadeEarned(meta)+delta};
   const after=rankAfter(saved,bank.courses,credits,next,before),rankMeta=settleLevelWallet(next,before,after);
   if(!validRankCycle(rankMeta))throw Error('Cannot save this result. No XP changed.');
   return {practice:{...practice,rankMeta},revisionAdded:1,receipt,balance:after.earned,saved,credits:{...credits,rankMeta}};
  });
  if(token===epoch){progress=result.saved;quizCredits=result.credits;onRankChange();}
  return result;
 }});
 const arcade=createXpArcadeController({app,transact:playXp,claim:claimArcadeXP,onRankChange:receipt=>{
  paintRankBoard();onRankChange();
  const level=receipt?.levelUp??0;
  if(receipt?.newBonus||receipt?.retryBonus){
   const host=app.querySelector('.training-walk-host');
   if(host){
    host.innerHTML=bonusSummary();
    if(receipt.autoBonus&&active()&&detail==='profile'&&!document.hidden){
     pendingTrialLevel=Math.max(pendingTrialLevel,level);
     void openTrial();return;
    }
   }
  }
  if(level&&active()&&detail==='profile')onLevelUp(level);
 }});
 const cases=createCaseCabinet({app,active:()=>active()&&caseRoute,balance:()=>fieldRank(progress,bank.courses,quizCredits).earned,locker:()=>readLocker(quizCredits.rankMeta),openCase:openCosmeticCase});
 const creditsBoard=createCreditsBoard({app,active:()=>active()&&boardRoute,balance:()=>fieldRank(progress,bank.courses,quizCredits).earned});
 const cargo=createCargoCabinet({app,active:()=>active()&&cargoRoute,balance:()=>fieldRank(progress,bank.courses,quizCredits).earned,locker:()=>readLocker(quizCredits.rankMeta),purchase:buyShopItem});
 const targetRange=createTargetRange({app,active:()=>active()&&rangeRoute,balance:()=>fieldRank(progress,bank.courses,quizCredits).earned,locker:()=>readLocker(quizCredits.rankMeta),purchase:buyShopItem});
 const motor=createMotorClub({app,active:()=>active()&&motorRoute,balance:()=>fieldRank(progress,bank.courses,quizCredits).earned,locker:()=>readLocker(quizCredits.rankMeta),purchase:buyShopItem});
 const shop=createXpBreakShop({app,canOpen:()=>detail==='profile'&&!arcade.isBusy()&&!relay.busy(),balance:()=>fieldRank(progress,bank.courses,quizCredits).earned,locker:()=>readLocker(quizCredits.rankMeta),preview:item=>{
  const current=readLocker(quizCredits.rankMeta);
  const meta=item?{...quizCredits.rankMeta,locker:{owned:[...new Set([...current.owned,item.id])],equipped:{...current.equipped,[item.slot]:item.id}}}:quizCredits.rankMeta;
  document.documentElement.toggleAttribute('data-locker-trying',!!item);
  applyLocker(meta);
  const hub=app.querySelector('.rw-hub .locker-shop-entry small');
  if(hub&&progress)hub.textContent=money(fieldRank(progress,bank.courses,quizCredits).earned);
  const desk=app.querySelector('[data-locker-desk]');
  if(desk&&progress)desk.innerHTML=renderDeskKit(meta,fieldRank(progress,bank.courses,quizCredits))+renderParkedCar(meta);
 },purchase:buyShopItem});
 async function advanceOrPrestige(prestige){
  if(!(prestige?prestigeAsk:advanceAsk)||disabled())return;
  const expected=quizCredits.rankMeta?.season??'',expectedRank=quizCredits.rankMeta?.rank??0,restoreEpoch=quizCredits.rankMeta?.restoreEpoch;
  const update=s=>{if(prestige)prestigeNotice=s;else advanceNotice=s;};
  libraryBusy=true;
  try{
   const quizBank=await getRankQuizBank();
   if(!quizBank)throw Error('FINDR could not load revision progress. Nothing changed.');
   const result=await rankFileTransaction((saved,practice)=>{
    const credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice),rank=fieldRank(saved,bank.courses,credits);
    const challenge=savedStrictSurprise(saved);if(challenge?.surpriseStrict&&!ended(saved,challenge))throw Error('Finish or forfeit your Surprise Me run before resetting your XP.');
    if(meta.restoreEpoch!==restoreEpoch||meta.season!==expected||rank.rank!==expectedRank)throw Error('Your rank or run changed in another tab. Nothing changed.');
    if(prestige){
     if(!isPrestigeReady(credits)||meta.prestige>=3999)throw Error('Complete every quiz and mock and pass all full papers first.');
     if(rank.earned<prestigeXpTarget(meta.prestige))throw Error('You need '+prestigeXpTarget(meta.prestige).toLocaleString('en-GB')+' spendable XP to Prestige. Nothing changed.');
     const nextMeta={...(meta.locker?{locker:meta.locker}:{}),...(meta.restoreEpoch?{restoreEpoch:meta.restoreEpoch}:{}),...(meta.surprisePaid?{surprisePaid:meta.surprisePaid}:{}),...(meta.surpriseChallengePaid?{surpriseChallengePaid:meta.surpriseChallengePaid}:{}),prestige:meta.prestige+1,season:crypto.randomUUID(),rank:rank.rank,arcadeSeq:0,arcadeDelta:0,arcadeEarned:0,walletBase:rank.courseXP,walletLevel:1,levelCurve:0,longCurveAnchor:0,levelBase:rank.courseXP,...(meta.badges?{badges:meta.badges}:{})};
     const nextPractice={...practice,activeRunId:null,runs:[],rankQuizCredits:[],rankQuizDone:[],rankPaperCredits:[],rankMockCredits:[],rankAwards:{},rankMeta:nextMeta};
     return {practice:nextPractice,revisionAdded:1,archiveKey:'findr-prestige-archive:'+nextMeta.season,archive:{saved,practice,archivedAt:Date.now()}};
    }
    if(rank.level<MAX_FIELD_LEVEL||rank.rank+1>=MAX_ACCEPTED_RANK)throw Error('Reach Level 15 to accept the next rank.');
    const {walk,relay:oldRelay,boost,boost5,freeSpins,detectorMisses,arcadeClaimSpins,arcadeDrySpins,arcadeLessonAnchor,...keep}=meta,rankMeta={...keep,rank:rank.rank+1,walletBase:rank.walletGross,walletLevel:1,levelCurve:0,longCurveAnchor:0,levelBase:rank.levelGross,arcadeEarned:legacyArcadeEarned(meta),arcadeSeq:meta.arcadeSeq+1};
    if(!validRankCycle(rankMeta))throw Error('FINDR could not save the new rank. Nothing changed.');
    return {practice:{...practice,rankMeta},revisionAdded:1};
   });
   progress=await store.load();quizCredits=revisionRankCredits(result.practice,quizBank);
   prestigeAsk=false;advanceAsk=false;
   update(prestige?'Prestige '+romanPrestige(quizCredits.rankMeta.prestige)+' unlocked. Training progress and accepted rank kept.':'Rank '+((quizCredits.rankMeta.rank??0)+1)+' accepted. Spendable XP reset; progress kept.');
   onRankChange();
  }catch(e){update(e.message||'Nothing was reset. Try again.');}
  finally{libraryBusy=false;paint();}
 }
 let resetRankPlan=null,resetRankNotice='',resetRankDone=false;
 function renderRankReset(){
  return `<section class="training-prestige" id="training-rank-reset" aria-labelledby="training-rank-reset-title"><h2 id="training-rank-reset-title">Fresh start</h2><p>Start over at Rank 1, Level 1 and 0 XP. Reset your whole rank profile on this device.</p>
  <p role="status">${esc(resetRankNotice)}</p>
  ${resetRankDone?button('rank-check-locker','Check My Locker'):''}
  ${resetRankPlan?`<div class="training-prestige-confirm" role="group" aria-label="Confirm fresh start"><p><strong>This removes XP, Prestige, badges, training progress, quiz and mock history, arcade progress and XP Shop purchases, including cars, skins and equipped items.</strong></p><p>Manuals, installed course packs, standalone emulator settings, separate EPA and revision workbooks, and posted leaderboard entries are not changed. Download a backup if you want a copy you can keep.</p><p>${button('rank-reset-confirm','Reset full profile','',true)} ${button('rank-reset-cancel','Cancel')} ${button('rank-backup','Back up rank first')}</p></div>`:button('rank-reset-open','Fresh start','aria-expanded="false" '+(libraryBusy?'disabled':''))}</section>`;
 }
 async function openRankReset(){
  if(detail!=='profile'||disabled()||arcade.isBusy()||relay.busy())return;
  const token=epoch;
  libraryBusy=true;resetRankNotice='';resetRankDone=false;
  try{
   const {progress:saved,practice}=await rankFileTransaction();
   if(token===epoch)resetRankPlan={epoch:token,saved,practice};
  }catch(e){if(token===epoch)resetRankNotice=e.message||'The profile could not be read. Nothing changed.';}
  finally{libraryBusy=false;if(token===epoch){paint();app.querySelector('[data-training-action="rank-reset-cancel"]')?.focus({preventScroll:true});}}
 }
 async function confirmRankReset(){
  if(detail!=='profile'||!resetRankPlan||resetRankPlan.epoch!==epoch||disabled()||arcade.isBusy()||relay.busy())return;
  const token=epoch,plan=resetRankPlan;
  libraryBusy=true;resetRankNotice='Resetting your rank profile…';paint();
  try{
   const quizBank=await getRankQuizBank();
   if(!quizBank)throw Error('Your rank profile could not be loaded. Nothing changed.');
   if(epoch!==token||detail!=='profile')return;
   const result=await rankFileTransaction((saved,practice,courseLibrary)=>{
    if(!same(saved,plan.saved)||!same(practice,plan.practice))throw Error('Your profile changed in another tab. Open Fresh start again to review your reset.');
    const rankMeta={...rankCycle(null),rank:0,walletLevel:1,restoreEpoch:crypto.randomUUID()};
    const nextPractice={...emptyFessStore(),soundEnabled:practice.soundEnabled,rankMeta};
    const removedItems=readLocker(rankCycle(practice)).owned.length;
    return {progress:createProgress(),practice:nextPractice,added:1,revisionAdded:1,removedItems,
     archiveKey:RECOVERY_KEY,archive:createFullRankFile(saved,practice,courseLibrary)};
   },{full:true});
   // Arcade target scores live outside the rank store. Leave all other browser preferences alone.
   try{
    for(let i=localStorage.length-1;i>=0;i--){const key=localStorage.key(i);if(key?.startsWith('findr-range-best-v1:'))localStorage.removeItem(key);}
   }catch{}
   progress=await store.load();quizCredits=revisionRankCredits(result.practice,quizBank);courseDeck=rotateOffers('training');courseDeckReady=false;
   resetRankPlan=null;rankRestorePlan=null;advanceAsk=false;prestigeAsk=false;advanceNotice='';prestigeNotice='';
   document.documentElement.removeAttribute('data-locker-trying');applyLocker(quizCredits.rankMeta);onRankChange();
   if(epoch===token){
    resetRankDone=true;
    resetRankNotice='Fresh start complete. Rank 1, Level 1 and 0 XP. '+(result.removedItems?result.removedItems+' owned '+(result.removedItems===1?'item removed. ':'items removed. '):'No owned items to remove. ')+'You can still browse the catalogue; those items are not owned. A recovery copy is available under Rank backup.';
   }
  }catch(e){if(epoch===token){resetRankPlan=null;resetRankNotice=e.message;}}
  finally{libraryBusy=false;paint();if(epoch===token&&detail==='profile')app.querySelector('[data-training-action="rank-reset-open"]')?.focus({preventScroll:true});}
 }
 function relayLearning(){
  const available=builtIns().filter(c=>c.id!==legacyId&&courseRankXP(c));
  const unfinished=c=>!courseSummary(state(),c).complete;
  const next=available.find(c=>c.id===state().activeCourseId&&unfinished(c))??available.find(unfinished);
  const suggested=next?`<a href="#training/${esc(next.id)}"><strong>${courseSummary(state(),next).passed?'Continue':'Start'} · ${esc(next.includedCourse?next.title:next.model)}</strong> →</a>`:'';
  return `<section class="rw-learn" id="rw-learn"><small>TRAINING · EARN XP</small>${suggested}<div><a href="#training">All courses</a> · <a href="#quizzes/callouts">Call-out quizzes</a></div></section>`;
 }
 function machineTabs(second){
  return `<div class="rw-tabs"><a href="${profileRoute}">‹ Rank Profile</a><button type="button" data-shop-open="cabinet">Cabinet finishes</button>
  <a href="${profileRoute}/arcade" ${second?'':'aria-current="page"'}>Classic Cabinet<small>3 reels · 1 line</small></a>
  <a href="${profileRoute}/relay" ${second?'aria-current="page"':''}>Relay Works<small>5 reels · 21 lines</small></a></div>`;
 }
 function trainingProfile(){
  const entries=bank.courses.filter(c=>c.id!==legacyId||retainedBadgeAt(progress,c,quizCredits.rankMeta?.badges)!==null).map((c,patchIndex)=>{const at=retainedBadgeAt(progress,c,quizCredits.rankMeta?.badges);return {c,patchIndex,at,earned:at!==null};});
  const earned=entries.filter(e=>e.earned).sort(courseOrder);
  const cards=(rows)=>rows.map(({c,patchIndex,earned})=>`<a class="training-badge-card" ${earned?'data-locker-earned':''} data-panel-badge="${esc(c.id)}" href="#training/${esc(c.id)}">${courseBadge(c,{earned,patchIndex})}<strong>${esc(c.model)}</strong><small>${esc(c.title===c.model?c.manufacturer:c.title)}${c.authorSupplied?' · Imported course':''}</small></a>`).join('');
  const currentRank=fieldRank(progress,bank.courses,quizCredits),currentMeta=quizCredits.rankMeta;
  return `<a class="training-back" href="#training">Training courses</a><header class="training-hero" data-locker-profile-banner><div class="eyebrow">FINDR / YOUR PRACTICE RECORD</div><h1>Training Profile</h1><p>Your rank and panel badges are saved on this device. No account required.</p><div class="rw-hub">${[
  ['arcade','Arcade','Two cabinets','M4 5h16v11H4zM8 9v3m4-3v3m4-3v3M4 20h16'],
  ['shop','XP Shop',money(currentRank.earned),'M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4'],
  ['break-room','Break Room','Your workshop','M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m5-2v2'],
  ['garage','Motor Club','Showroom & drive','M3 11l3-6h12l3 6v7H3zM3 11h18M6 14h2m8 0h2M5 18v2m14-2v2']
 ].map(([route,name,hint,path])=>{
  const tag=route==='shop'?'button':'a';
  return `<${tag} ${tag==='a'?'href="'+profileRoute+'/'+route+'"':'type="button" class="locker-shop-entry" data-shop-open'}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg><b>${name}</b><small>${hint}</small></${tag}>`;
 }).join('')}</div><a class="secondary locker-motor-entry" href="#training/@profile/leaderboard">Credits leaderboard</a> <a class="secondary locker-motor-entry" href="#training/@profile/arena3d">Pulse Arena 3D</a> <a class="secondary locker-motor-entry" href="#training/@profile/cases">Skin Cases</a></header><div data-locker-desk>${deskKit()}</div><div class="training-profile-rank-layout">${renderXpGuide()}${renderFieldRank(progress,bank.courses,{open:true,...quizCredits,headerless:true})}</div>
  ${revisionNext()}${renderAdvance()}${renderPrestige()}<div class="training-arcade-inline">${machineTabs(false)}${renderXpArcade(fieldRank(progress,bank.courses,quizCredits).earned,quizCredits.rankMeta?.boost??0,quizCredits.rankMeta?.collectorXP??0,quizCredits.rankMeta?.collectorCount??0,quizCredits.rankMeta?.boost5??0,quizCredits.rankMeta?.logoOddsCount??0,quizCredits.rankMeta?.arcadeWinStreak??0,quizCredits.rankMeta?.freeSpins??0,regularMatchBp(arcadeBadges(progress,quizCredits.rankMeta)),quizCredits.rankMeta?.detectorMisses??0,currentMeta?.arcadeClaimSpins??0,currentRank.rank,arcadeBombBp(currentMeta?.arcadeDrySpins,currentRank.rank,currentRank.cleared,currentMeta?.arcadeLessonAnchor))}<div class="training-walk-host">${bonusSummary()}</div><p><a href="#quizzes">Practise a quiz</a> · <a href="#training">Choose a panel course</a></p></div>
  <section class="training-badge-shelf" aria-labelledby="training-rank-files-title"><h2 id="training-rank-files-title">Rank backup</h2><p>Back up your rank, XP, training courses and packs, badges, quiz and mock history, arcade progress and XP Shop unlocks. Restoring replaces this profile with the file you choose. Manuals and standalone emulator settings stay here. No account or upload needed.</p><p><strong>Separate revision courses:</strong> British Standards, BAFE and SSAIB revision progress, mock results and case drafts stay in this browser and are not included in this file. Use Download my case notes inside a case for a readable copy of your draft.</p><div class="inline-actions">${button('rank-backup','Backup rank file')}${button('rank-restore','Restore rank file')} ${button('rank-recovery','Download recovery copy')}<input id="training-rank-file" type="file" accept=".json,application/json" hidden></div>
  ${rankRestorePlan?`<div class="training-prestige-confirm" aria-label="Confirm profile restore"><p><strong>${esc(rankRestorePlan.name)}</strong> will replace your current training, rank and revision progress. You’ll keep a recovery copy of the previous profile on this device.</p>${rankRestorePlan.data.version<4?'<p>This older save contains rank and completion records only. Detailed lesson sessions or quiz and mock attempts that aren’t in the file can’t be restored.</p>':''}<p>${button('rank-restore-confirm','Replace profile with this save','',true)} ${button('rank-restore-cancel','Cancel restore')}</p></div>`:''}
  <p role="status" aria-live="polite">${esc(rankNotice)}</p></section>
  <section class="training-badge-shelf" data-locker-badge-shelf aria-labelledby="training-panel-badges-title"><h2 id="training-panel-badges-title">Panel badge collection</h2><p><strong>${earned.length} / ${entries.length}</strong> earned. Finish all required tasks in a panel course, including its final check, to unlock its badge.</p>${earned.length?`<div class="training-badge-grid">${cards(earned)}</div>`:'<p>No badges yet. Pick a panel to start your collection.</p>'}
  ${earned.length<entries.length?`<details><summary>See locked panel badges (${entries.length-earned.length})</summary><div class="training-badge-grid">${cards(entries.filter(e=>!e.earned))}</div></details>`:''}</section>${renderRankReset()}`;
 }
 const rail=createRail(app);
 let generalCleanup=null;
 let courseDeck=rotateOffers('training'),courseDeckReady=false;
 function courseCard(c){
  const s=courseSummary(state(),c),edition=panelEdition(c);
  return `<a class="training-course-card" href="#training/${esc(c.id)}" data-course-id="${esc(c.id)}"${themeAttributes(edition)}>${edition?panelArt(edition):courseCover(c)}${compactHeading(c)}<h4>${esc(c.includedCourse?c.title:c.model)}</h4>${c.includedCourse?`<small>${esc(c.model)}</small>`:''}${c.authorSupplied?'<span class="training-author-label">Author-supplied course</span>':''}<p>${esc(c.shortDescription||c.scope)}</p><div class="training-reward-row"><div class="training-reward-row__meter"><progress value="${s.passed}" max="${s.required}" aria-label="${esc(c.model)} course progress"></progress><span class="training-course-status"><span class="ac-full-status">${statusText(s.status)}${s.passed?' · '+s.passed+'/'+s.required:''}</span><span class="ac-short-status">${s.complete?'✓ Complete':s.passed?s.passed+' / '+s.required+' tasks':'Start course'}</span></span></div>${courseRankXP(c)?renderXpRosette(courseRankXP(c,state(),courseDeck),s.complete,'course',courseRankXP(c,state(),courseDeck)>courseRankXP(c),courseFire(state(),c,courseDeck)):''}</div>${s.complete?'<span class="training-badge-earned">✓ Panel badge earned</span>':''}</a>`;
 }
 const lessonTutor=createLessonTutor({app,board,paint,disabled,onHelp:()=>commit(recordHelp(state(),course(),'guide'))});
 const visits=createVisit({app,board,paint,disabled});
 const coach=createCoach({board,esc,paint,fetcher,downloadJSON,app});
 function catalogueResults(){
  const q=normaliseTrainingSearch(courseQuery),visible=bank.courses.filter(c=>c.id!==legacyId&&(!manufacturerFilter||c.manufacturer===manufacturerFilter)&&
   (!q||[c.manufacturer,c.model,c.title,c.id,c.manufacturer+' '+c.model,...courseLabel(c)].some(label=>normaliseTrainingSearch(label).includes(q))));
  const featured=q?[]:featuredCourseIds.map(id=>visible.find(c=>c.id===id&&!c.authorSupplied)).filter(Boolean);
  const other=visible.filter(c=>!featured.includes(c)).sort((a,b)=>a.manufacturer.localeCompare(b.manufacturer,'en-GB'));
  const count=`${visible.length} ${visible.length===1?'course':'courses'}`;
  return `<div class="ac-results-head"><h1>Panel courses</h1><span class="training-result-count" role="status" aria-label="${count}">${visible.length}</span>
   <div class="ac-utilities"><button type="button" class="av-open" data-voice="settings" aria-haspopup="dialog" aria-label="Narrator">${icon('audio')}<span>Narrator</span></button><a class="training-profile-link" href="${profileRoute}" aria-label="Training profile">${icon('profile')}<span>Profile</span></a></div>
  </div>
  ${!visible.length?`<div class="ac-empty"><p>No matching courses. Try another model or clear your filters.</p>${button('clear-course-search','Clear filters')}</div>`:
   `<div class="ac-grid">${[...featured,...other].map(courseCard).join('')}</div>`}`;
 }
 function refreshCourseResults(){
  const results=app.querySelector('#training-course-results');if(results)results.innerHTML=catalogueResults();
 }
 function landing(){
  if(coach.active())return coach.view();
  if(detail==='shared')return coach.entry(bank.courses.filter(c=>!c.academy),{shared:true});
  const last=bank.courses.find(c=>c.id===state().activeCourseId),session=last&&getSession(state(),last),parked=last&&getResumableLesson(state(),last);
  const allBrands=[...new Set(bank.courses.map(c=>c.manufacturer))].sort();

  const resume=last&&(session||parked)?`<div class="ac-resume">${parked&&(!session||session.phase==='complete')?
    button('resume-course','Resume · '+esc(courseLabel(last)[0])+' →',`data-course-id="${esc(last.id)}" data-lesson-id="${esc(parked.lessonId)}"`):
    `<a href="#training/${esc(last.id)}/${session.phase==='complete'?'':'session'}">${session.phase==='complete'?'Revisit':'Resume'} · ${esc(courseLabel(last)[0])} →</a>`}</div>`:'';
  const challenge=surprisePool(bank.courses).flat().length>=10?button('start-surprise',savedSurprise(state())&&getSession(state(),savedSurprise(state()))?.phase!=='complete'?'Resume Surprise Me':'Surprise me · 10 tasks','',true):'';
  const practice=`<div class="ac-practice">${coach.canStart(bank.courses)?'<button type="button" class="secondary" data-coach="starter">Try a guided task</button>':''}
    ${challenge}</div>
    <section class="training-quick-practice" aria-labelledby="training-quick-title">
    <header><h2 id="training-quick-title">Quick practice</h2><span>No timer or score</span></header>
    <ul class="training-quick-list">
      ${coach.canTry(bank.courses)?`<li><button type="button" class="training-quick-row" data-coach="start-reception"><span><strong>Find the reception fault</strong><small>C-TEC CAST ZFP</small></span><span aria-hidden="true">›</span></button></li>`:''}
      <li><a class="training-quick-row" href="./test-builds/index.html#practice/taktis-then-now"><span><strong>Is the fault still showing?</strong><small>Kentec Taktis</small></span><span aria-hidden="true">›</span></a></li>
      <li><a class="training-quick-row" href="./test-builds/index.html#practice/taktis-handover"><span><strong>Check a dodgy handover</strong><small>Kentec Taktis</small></span><span aria-hidden="true">›</span></a></li>
      <li><a class="training-quick-row" href="./test-builds/index.html#practice/inspire-readback"><span><strong>Which 023?</strong><small>Notifier INSPIRE E10</small></span><span aria-hidden="true">›</span></a></li>
    </ul>
  </section>`;
  const tools=`<a class="ac-row" href="#training/shared"><span>Open a shared trainer<small>Practise from a file you’ve received</small></span>${icon('arrow')}</a>
   ${coach.entry(bank.courses.filter(c=>!c.academy))}
   <div class="training-library-footer">${libraryOpen?libraryPanel():button('library-open','Manage course packs','aria-expanded="false"')}</div>`;
  return `<div class="ac-catalogue">
   ${knowledgeRail({practice,tools})}
   ${library.bundledUnavailable?.()?'<p class="training-library-note" role="status">Some courses are unavailable. Refresh FINDR to try again.</p>':''}
   <section id="training-manufacturers" aria-label="Panel training">
    <div class="ac-filters">
     <label class="ac-search">${icon('search')}<input id="training-course-query" placeholder="Search panels" aria-label="Search by make or model" type="search" maxlength="80" autocomplete="off" value="${esc(courseQuery)}"></label>
     <label class="ac-make"><select id="training-manufacturer-filter" aria-label="Manufacturer"><option value="">All makes</option>${allBrands.map(b=>`<option value="${esc(b)}" ${b===manufacturerFilter?'selected':''}>${esc(b)}</option>`).join('')}</select>${icon('down')}</label>
    </div>
    ${resume}
    <div id="training-course-results">${catalogueResults()}</div>
   </section>
   <p class="training-fire-note">The three featured XP offers include a 10% bonus.</p>
   <p class="training-disclaimer">These courses use fictional sites and devices. Independent passes and work completed with help are recorded separately.</p>
  </div>`;
 }
 function libraryPanel(){
  return `<section class="training-library"><div class="training-library-heading"><div><h2>Course library</h2><p>Import or update your own packs here.</p></div>${button('library-open',libraryOpen?'Close library':'Add / update courses',`aria-expanded="${libraryOpen}"`)}</div>${libraryOpen?`<div class="training-library-content"><p>Choose a course-pack JSON file, or paste its public GitHub file link. We’ll check its tasks before adding it. Built-in courses and quiz scores stay separate.</p><div class="training-library-actions">${button('import-file','Choose course file')}<input type="file" id="training-pack-file" accept=".json,application/json" hidden>${button('export-template','Download authoring template')}<a class="secondary" href="https://github.com/william2535/Findr/blob/main/docs/training/CLOUD-AUTHORING.md" target="_blank" rel="noopener noreferrer">Guide for your assistant ↗</a></div>${importFile?`<p>Selected: ${esc(importFile.name)}</p>`:''}<label for="training-pack-url">Public GitHub JSON link</label><div class="training-library-url"><input type="url" id="training-pack-url" inputmode="url" autocomplete="off" placeholder="https://raw.githubusercontent.com/…/course-pack.json" value="${esc(importURL)}" ${libraryBusy?'disabled':''}>${button('import-url','Check link')}</div>${importFile?button('preview-import','Check selected file'):''}<p class="training-library-note">File imports work offline once the supported simulator is installed. GitHub links need a connection. A new simulator still needs an app update; a new course for an installed simulator does not.</p>${libraryBusy?'<button type="button" class="secondary" data-training-action="library-cancel">Cancel check</button>':''}<p role="status" class="training-library-status">${esc(libraryStatus)}</p>${libraryError?`<p role="alert" class="training-library-error">${esc(libraryError)}</p>`:''}${importPlan?`<section id="training-import-preview"><h3>${esc(importPlan.title)} · revision ${importPlan.revision}</h3><ul>${importPlan.courses.map(c=>`<li>${esc(c.manufacturer)} · ${esc(c.model)}<small>${esc(c.title)} · course v${c.version}</small></li>`).join('')}</ul><p>${esc(importPlan.warning)}</p><p>${importPlan.action==='update'?'Earlier editions and earned results are kept. Compatible updates preserve your current attempt exactly; newly started lessons use the updated content.':importPlan.action==='skip'?'This exact pack is already installed.':'This adds courses to this device. It does not publish them to everyone.'}</p>${button('apply-import',importPlan.action==='skip'?'Already installed':importPlan.action==='update'?'Save pack update':'Add these courses','',true)}</section>`:''}${library.list().length?`<h3>Imported packs</h3><ul class="training-imported-packs">${library.list().map(p=>`<li><span><strong>${esc(p.title)}</strong><small>Revision ${p.revision} · ${p.courses} courses${p.history?' · '+p.history+' earlier versions kept':''}${p.included?' · Now included in FINDR':''}</small></span><div>${p.sourceURL&&!p.included?button('library-update','Check for updates',`data-pack-id="${esc(p.packId)}"`):''}${button('export-pack','Export JSON',`data-pack-id="${esc(p.packId)}"`)}</div></li>`).join('')}</ul>`:''}</div>`:''}</section>`;
 }
 function downloadJSON(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
 async function handleLibrary(action,target){
  if(action==='library-cancel'){importAbort?.abort();return;}
  if(action==='library-update'){const entry=library.list().find(p=>p.packId===target.dataset.packId);if(!entry?.sourceURL)return;importURL=entry.sourceURL;action='import-url';}
  if(libraryBusy)return;
  if(action==='library-open'){libraryOpen=!libraryOpen;paint();app.querySelector('.training-library-footer [data-training-action=library-open]')?.focus();return;}
  if(action==='import-file'){app.querySelector('#training-pack-file')?.click();return;}
  if(action==='export-template'){downloadJSON(library.template(),'findr-course-pack-template.json');return;}
  if(action==='export-pack'){downloadJSON(library.export(target.dataset.packId),target.dataset.packId+'.json');return;}
  if(action==='apply-import'){if(!importPlan)return;libraryBusy=true;libraryError='';paint();try{bank=await library.apply(importPlan);libraryStatus=importPlan.action==='skip'?'This pack is already installed.':'Course pack saved. Its courses are ready below.';importPlan=null;importFile=null;importURL='';}catch(e){libraryError=e.message;}finally{libraryBusy=false;paint();}return;}
  if(action==='import-url'||action==='preview-import'){
   const input=action==='import-url'?importURL.trim():importFile;if(!input){libraryError=action==='import-url'?'Paste a public GitHub JSON file link first.':'Choose a course-pack JSON file first.';paint();return;}
   importAbort=new AbortController();const controller=importAbort;libraryBusy=true;importPlan=null;libraryError='';libraryStatus=typeof input==='string'?'Downloading course file…':'Reading course file…';paint();
   try{const pack=await readCoursePack(input,{fetcher,signal:controller.signal});if(controller.signal.aborted)throw new DOMException('Cancelled','AbortError');libraryStatus='Checking course format and simulator tasks…';paint();importPlan=await library.preview(pack,{sourceURL:typeof input==='string'?input:undefined,signal:controller.signal,onProgress:({completed,total})=>{libraryStatus=`Checked ${completed} of ${total} practical tasks.`;const el=app.querySelector('.training-library-status');if(el)el.textContent=libraryStatus;}});if(controller.signal.aborted){importPlan=null;throw new DOMException('Cancelled','AbortError');}libraryStatus='Checks complete. Review the pack before adding it.';}catch(e){libraryError=e.name==='AbortError'?'Course check cancelled. Nothing was imported.':e.message;libraryStatus='';}finally{libraryBusy=false;importAbort=null;paint();}
  }
 }
 app.addEventListener('change',e=>{if(!active())return;if(e.target.dataset.trainingSelect&&!e.target.disabled){void press(e.target.dataset.trainingSelect+e.target.value);return;}if(e.target.id==='training-rank-file'){const file=e.target.files?.[0];e.target.value='';if(file)void rankFileAction('restore',file);return;}if(e.target.id==='training-pack-file'){importFile=e.target.files?.[0]||null;importPlan=null;libraryError='';paint();}if(e.target.id==='training-manufacturer-filter'){manufacturerFilter=e.target.value;refreshCourseResults();}});
 app.addEventListener('input',e=>{if(!active())return;if(e.target.id==='training-pack-url'){importURL=e.target.value;importPlan=null;}if(e.target.id==='training-course-query'){courseQuery=e.target.value;refreshCourseResults();}});
 const retakeStages=c=>[...c.lessons,c.finalCheck].filter(Boolean);
 const retakeOf=(p,c)=>p?.courses?.[c.id]?.version===c.version?p.courses[c.id].retake:null;
 function markRetake(next,c){
  if(retakeOf(next,c))recordRetakeStage(next.courses[c.id],retakeStages(c));
  return next;
 }
 async function startRetake(c,lessonId){
  if(disabled()||!c||c.id===SURPRISE_ID||!courseSummary(progress,c).complete)return;
  const existing=retakeOf(progress,c),run=existing??{token:crypto.randomUUID(),step:0};
  const intended=retakeTarget(retakeStages(c),state().courses[c.id],run,lessonId);
  if(!intended)return;
  const current=getSession(state(),c),paused=state().courses[c.id]?.lessonSessions?.[intended.id];
  const resume=(current?.retakeToken===run.token&&current.lessonId===intended.id&&current.phase!=='complete')||(paused?.retakeToken===run.token&&paused.phase!=='complete');
  let next=startLesson(state(),c,intended.id,{restart:!resume});
  next.courses[c.id].retake={...run};
  next.courses[c.id].session.retakeToken=run.token;
  if(!resume)next.courses[c.id].session.queue.forEach(row=>{row.helpLevel=0;});
  next=ensureSnapshot(next,c);
  await commit(next,{destination:'#training/'+c.id+'/session',focusTask:true});
 }
 function chooseLesson(c,retake=false){
  const stages=retakeStages(c),row=state().courses[c.id],run=retakeOf(state(),c),done=retakeDone(stages,run);
  if(stages.length<2)return '';
  const choices=stages.map((l,i)=>{
   const pending=row?.version===c.version&&(row.session?.lessonId===l.id?row.session:row.lessonSessions?.[l.id]);
   const resume=pending&&pending.phase!=='complete'&&(!retake||!!run&&pending.retakeToken===run.token);
   const completed=retake?done.has(l.id):lessonSummary(state(),c,l.id).complete;
   if(retake&&completed)return '';
   const status=resume?'Resume':completed?'Practise':'Start';
   return button(retake?'retake-course':'choose-lesson',
    '<span>'+esc(l===c.finalCheck?'Final check':'Lesson '+(i+1))+' · '+status+'</span><strong>'+esc(l.title)+'</strong>',
    'data-lesson-id="'+esc(l.id)+'"');
  }).join('');
  return '<details class="training-choose"><summary>'+(retake?'Choose a retake lesson':'Choose a lesson')+'<span>Any order</span></summary><div>'+choices+'</div></details>';
 }
 function outline(c){
  const summary=courseSummary(state(),c),session=getSession(state(),c),lessons=[...c.lessons,c.finalCheck].filter(Boolean);
  const parked=getResumableLesson(state(),c),resumable=session&&session.phase!=='complete';
  const nextLesson=resumable?lessons.find(l=>l.id===session.lessonId):parked?lessons.find(l=>l.id===parked.lessonId):lessons.find(l=>!lessonSummary(state(),c,l.id).complete);
  const edition=panelEdition(c);
  const mix=esc(taskMix(lessons.flatMap(l=>l.tasks)));
  const evidence=c.sourceIds.length?button('show-evidence','Open manual evidence ↘'):'';
  const action=resumable||nextLesson?resumable?`<a class="primary" href="#training/${esc(c.id)}/session">Resume lesson</a>`:button('start-next',parked?'Resume lesson':summary.passed?'Start next lesson':'Start first lesson',`data-next-lesson="${esc(nextLesson.id)}"`,true):'';
  const opening=edition?`
   <header class="training-course-heading training-course-cover-heading ac-panel-hero">
    ${panelIntro(edition,action)}${panelArt(edition)}
   </header>
   <div class="ac-course-meta">
    <details><summary>Course details <span>${mix}</span></summary>
     <strong>${esc(c.title)}</strong>${c.includedCourse?`<p>${esc(c.model)}</p>`:''}
     <p>${esc(c.scope)}</p>${evidence}
    </details>
    ${action?`<p><b>${resumable||parked?'Resume':summary.passed?'Up next':'First lesson'}</b>· ${esc(resumable?session.title:nextLesson.title)}</p>`:''}
   </div>
   ${refresher(c)}`:`<header class="training-course-heading training-course-cover-heading">${courseCover(c)}<div><div class="eyebrow">${esc(c.manufacturer)} / PANEL COURSE</div><h1>${esc(c.includedCourse?c.title:c.model)}</h1>${c.includedCourse?`<p>${esc(c.model)}</p>`:''}<p>${esc(c.scope)}</p>${c.authorSupplied?'<p class="training-author-label">Author-supplied course. Simulator goals are checked automatically; review the cited manuals for technical accuracy.</p>':''}<div class="training-course-mix"><span>${mix}</span>${evidence}</div></div></header>${refresher(c)}${resumable||nextLesson?`<div class="training-resume training-next-step"><div><span class="training-kicker">${resumable?'PICK UP WHERE YOU LEFT OFF':summary.passed?'UP NEXT':'START HERE'}</span><strong>${esc(resumable?session.title:nextLesson.title)}</strong></div>${action}</div>`:''}`;
  return `${soundControl()}<div class="at-nav"><a class="training-back" href="#training">‹ All courses</a>${voiceButton}</div>${opening}${chooseLesson(c)}${recordingSlot(panelRecordingId(c))}<div class="training-outcomes"><span><strong>${summary.passed}/${summary.required}</strong> tasks completed</span>${progress&&courseSummary(progress,c).complete?completionBadge(c):''}<span><strong>${summary.independent}</strong> passed independently</span><span><strong>${summary.helped}</strong> completed with help</span>${summary.previousEditionPassed?`<span><strong>${summary.previousEditionPassed}</strong> earlier-edition passes kept</span>`:''}</div>${assessmentCard(state(),c)}${summary.complete?'<section class="training-continue"><h2>Course retakes</h2><p>Repeat the lessons in any order. Your badge and earned XP stay saved.</p>'+button('retake-course',retakeOf(state(),c)?'Resume course retake':'Retake course','',true)+chooseLesson(c,true)+'</section>':''}${renderCoursePriorityPractice(c)}<div class="training-path">${lessons.map((lesson,i)=>{const s=lessonSummary(state(),c,lesson.id);return `<article class="training-stage ${nextLesson?.id===lesson.id?'is-next':''}" data-training-stage="${esc(lesson.id)}"><span class="training-stage-marker" aria-hidden="true">${s.complete?'✓':i+1}</span><div><span class="training-kicker">${phases[i]}</span><h2>${esc(lesson.title)}</h2><p>${esc(lesson.summary||lesson.description||'Use the panel, then explain what you found.')}</p><div class="training-stage-reward"><span class="training-stage-status">${esc(taskMix(lesson.tasks))} · ${statusText(s.status)}</span>${lessonRankXP(state(),c,lesson.id,courseDeck)}</div>${lessonPreview(lesson,id=>activityXP(courseTaskXP(progress,c,lesson.id,id,courseDeck),'task'))}${roundButtons(c,lesson.id)}</div>${button('start',s.complete?'Practise again':s.passed?'Continue':lesson===c.finalCheck?'Start final check':'Start lesson',`data-lesson-id="${esc(lesson.id)}"`)}</article>`;}).join('')}</div>${(summary.pendingReviews>0||summary.skills.some(s=>s.needsPractice))?`<section class="training-revisit"><h2>A little more practice</h2><p>Revisit just the skills you missed or completed with help.</p>${button('retry-missed','Practise missed skills','',true)}</section>`:''}${renderCourseMenuDrills(c,{open:detail==='review'})}${sources(c.sourceIds)}<p class="training-disclaimer">${esc(c.adaptation||'The controls are adapted for this course. The underlying panel simulation is shared with FINDR’s standalone trainer. Every record is fictional.')}</p>`;
 }
 function board(task,snapshot,{readonly=false,locked=false}={}){
  const v=simulationView(task,snapshot),t=getSimulator(task.simulator.id),controls=controlsFor(task,snapshot);
  const fire=renderFireFace(t,snapshot,controls,readonly||locked||disabled());
  const visual=fire||t.courseFace?.(snapshot,controls,readonly||locked||disabled()),choices=controls.filter(c=>c.kind==='choice'&&!visual?.mounted.has(c.id)&&(!visual||isFixture(c.id))),navigation=visual?[]:controls.filter(c=>c.kind==='navigation'&&!visual?.mounted.has(c.id)),numbers=visual?[]:controls.filter(c=>c.kind==='number'&&!visual?.mounted.has(c.id));
  const control=c=>`<button type="button" data-training-key="${esc(c.id)}" class="training-panel-key ${c.selected?'is-selected':''}" ${readonly||locked||disabled()||c.disabled?'disabled':''} ${c.selected?'aria-pressed="true"':''}>${esc(c.label)}</button>`;
  return `<section class="training-panel" tabindex="0" aria-label="${esc(t.title)} course simulator" data-training-simulator="${esc(t.id)}"><header><span>${esc(t.title)}</span><small>FICTIONAL TRAINING</small></header><div class="training-panel-indicators">${(v.indicators||[]).map(i=>`<span class="${i.active?'is-on':''}"><i aria-hidden="true" style="--lamp:${i.color==='amber'?'#ffbf00':['red','green','yellow'].includes(i.color)?i.color:'#ffe02e'}"></i>${esc(i.label)}${i.active&&i.pattern==='flashing'?' (flashing)':''}</span>`).join('')}${(v.counters||[]).map(([label,count])=>`<span><b>${esc(count)}</b> ${esc(label)}</span>`).join('')}</div><div class="training-board-visual ${fire?'is-fire':visual?'is-keypad':''}">${visual?visual.face:`<div class="${v.displayType==='led-only'?'training-led-readout':'training-lcd'}" aria-live="polite" aria-atomic="true"><h3>${esc(v.title)}</h3><div class="training-display-lines">${v.lines.map((line,i)=>`<p class="${v.selectedRow===i?'is-selected':''}">${esc(line)}</p>`).join('')}</div>${v.current&&!v.lines.includes(v.current)?`<p class="training-display-current">${esc(v.current)}</p>`:''}</div>${panelReference(t)}`}</div>${v.note&&!v.lines.includes(v.note)?`<p class="training-simulator-observation" role="status"><span>Simulator response</span>${esc(v.note)}</p>`:''}${!readonly?`<div class="training-panel-choices">${visual&&choices.length?'<small>Simulated device</small>':''}${choices.map(control).join('')}</div>${navigation.length?`<div class="training-panel-navigation">${navigation.map(control).join('')}</div>`:''}${numbers.length?`<details class="training-number-pad"><summary>Number keys</summary><div>${numbers.map(control).join('')}</div></details>`:''}`:''}<p class="training-panel-note">${readonly?'Last panel display for this question.':locked?'Your completed panel state.':'Touch the controls or focus the panel to use your keyboard.'} ${fire?'Original FINDR simulator · touch layout adapted · fictional training.':visual?(t.changesFixture?'FINDR simulator · fictional exercise.':'FINDR keypad · read-only simulation.'):(t.changesFixture?'Adapted controls · fictional fixture only.':'Adapted controls · read-only simulation.')}</p></section>`;
 }
 function lesson(c){
  c=getSessionCourse(state(),c);
  const session=getSession(state(),c);if(!session)return outline(c);
  if(session.phase==='complete')return c.id===SURPRISE_ID?surpriseFinished(c):finished(c,session);
  const actualTask=currentTask(state(),c),correction=course()?.displayCorrections?.[actualTask?.id],task=actualTask&&correction?{...actualTask,...Object.fromEntries(['prompt','explanation','hint'].filter(key=>typeof correction[key]==='string').map(key=>[key,correction[key]]))}:actualTask,attempt=currentAttempt(state(),c);if(!task)throw new Error('This saved task is no longer in the installed course. Your progress is kept.');
  if(c.id!==SURPRISE_ID){
   const intro=lessonTutor.present(c,session,task,attempt);
   if(intro)return intro;
  }
  let panel='',questionPanel='';
  if(task.kind==='practical')panel=board(task,attempt.simulatorState||createSimulation(task),{locked:attempt.passed});
  else{
   const previous=session.queue.slice(0,session.index).reverse().find(i=>i.simulatorState&&i.taskId===task.contextTaskId);
   const previousTask=previous&&tasks(c).find(t=>t.id===previous.taskId);
   const reading=previousTask?simulationView(previousTask,previous.simulatorState):null;
   const lines=reading?[...new Set([reading.title,...(reading.lines||[]),reading.current].filter(Boolean))]:(task.contextLines||[]);
   if(lines.length)panel=`<section class="training-context"><strong>Panel reading</strong>${lines.map(line=>`<p>${esc(line)}</p>`).join('')}</section>`;
   if(previousTask)questionPanel=`<details class="training-question-panel"><summary>See the full panel</summary>${board(previousTask,previous.simulatorState,{readonly:true})}</details>`;
  }
  const feedback=session.feedback,passed=attempt.passed,visibleHelp=disabled()?(currentTask(progress,c)?.id===task.id?currentAttempt(progress,c)?.helpLevel||0:0):attempt.helpLevel;
  const lastAnswer=task.kind==='question'&&feedback?attempt.attempts.at(-1)?.answer:null;
  const brief=task.briefing||(session.index===0?c.lessons.find(l=>l.id===session.lessonId)?.briefing:'');
  const summary=courseSummary(state(),course()||c);
  const practical=task.kind==='practical',eligible=canAsk(task,attempt);
  const dock=practical&&eligible?hintDock(button('hint','Hint','aria-label="Hint for this practical"')):'';
  const chosenOption=option=>{
   const chosen=option.id===lastAnswer,status=chosen?(feedback.correct?'Correct':'Last answer · try again'):'';
   return `<button type="button" class="secondary training-answer ${chosen?(feedback.correct?'is-correct':'needs-retry'):''}" data-training-action="answer" data-training-option="${esc(option.id)}" ${passed||disabled()?'disabled':''}><span>${esc(option.text)}</span>${status?`<small>${status}</small>`:''}</button>`;
  };
  return `${c.id===SURPRISE_ID?'<a class="training-back" href="#training">Training courses</a>':lessonTutor.toolbar(session,task,attempt,feedback,guideText)}<div class="training-course-meter"><span>Course progress</span><strong>${summary.passed} / ${summary.required} required tasks</strong></div><progress value="${summary.passed}" max="${summary.required}" aria-label="Course required tasks completed"></progress><div class="training-lesson-meta"><span>${esc(session.title)}${session.retakeToken?' · Course retake':''}${session.mode==='quiz'?' · Optional quiz round':''}</span><span>Task ${session.index+1} of ${session.queue.length}${attempt.review?' · Skill revisit':''}</span></div><progress class="training-lesson-progress" value="${session.queue.filter(x=>x.passed).length}" max="${session.queue.length}" aria-label="Lesson tasks completed"></progress>${(c.contentRevision||1)<(course()?.contentRevision||1)?'<p class="training-edition-note">Continuing your saved lesson, with the panel state and questions you started with.</p>':''}${timerControls(c)}<div class="training-task-heading" data-training-task-id="${esc(task.id)}"><div class="training-task-tools"><span class="training-kicker">${task.surpriseModel?esc(task.surpriseModel):task.kind==='practical'?'PANEL PRACTICE':'QUICK QUESTION'}</span>${!practical&&eligible?button('hint','Small hint'):''}</div><h1 id="training-task">${esc(task.prompt)}</h1>${session.mode==='quiz'?activityXP(courseRoundXP(progress,c,session.lessonId),'round'):activityXP(courseTaskXP(progress,c,session.lessonId,task.id,courseDeck),'task')}${brief?`<details class="at-brief"><summary>Visit notes</summary><p class="training-brief">${esc(brief)}</p></details>`:''}</div>${c.id===SURPRISE_ID&&session.index===0&&!attempt.passed?`<p class="training-first-task-note">${task.kind==='practical'?'Read the goal, then press the controls on the pictured panel. The task completes when the display matches. After three missed checks, you can ask for a hint.':'Choose an answer, then read the feedback. You can retry without restarting the lesson.'}</p>`:''}${c.id!==SURPRISE_ID?lessonTutor.support():''}${(eligible&&visibleHelp&&(c.id===SURPRISE_ID||lessonTutor.showHelp))?`<aside class="training-hint"><strong>A small hint</strong><p>${esc(task.hint)}</p>${visibleHelp>=2?`<p class="training-guided-next">${esc(guideText||'Use the documented steps below to find your place, then try the controls yourself.')}</p>${button('guide','Guide my next step')}`:button('guide','Guide my next step')}${visibleHelp>=3?`<ol>${(task.guide||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p>${esc(task.explanation)}</p><p>This task will be recorded as completed with help. An equivalent task later can show independent understanding.</p>`:button('solution','Show explanation & route')}</aside>`:''}${panel}${questionPanel}${session.mode==="lesson"&&!attempt.review&&(!practical||passed||(eligible&&lessonTutor.showHelp))?explain(task):""}${task.kind==='question'?`<div class="training-answer-options" aria-labelledby="training-task">${task.options.map(chosenOption).join('')}</div>`:''}<div id="training-feedback" class="training-feedback ${feedback?.correct?'is-correct':feedback?'needs-retry':''}" role="status">${feedback?feedback.correct?`<strong>${task.kind==='practical'?`<span class="training-practical-check" aria-hidden="true">✓</span> Practical complete. <span class="training-pass-grade">${feedback.independent?'Passed independently.':'Completed with help.'}</span>`:(feedback.independent?'Passed independently.':'Completed with help.')}</strong><p>${esc(task.explanation)}</p>`:`<strong>${task.kind==='practical'?'Let’s check where you are.':'Let’s look at the evidence again.'}</strong><p>${esc(task.answerFeedback?.[lastAnswer]||task.wrongFeedback||'Check the exact display, selected record and whether it describes a current condition or past information. Getting to the right record matters as much as recognising its label.')}</p>`:''}${feedback?`<button type="button" class="training-evidence-link" data-training-action="show-evidence">Evidence · ${task.sourceIds.length} ${task.sourceIds.length===1?'source':'sources'} ↓</button>`:''}</div><div class="training-task-actions">${passed?button('next','Continue','',true):task.kind==='practical'?button('check','Check the panel'):''}${!passed&&feedback?button('retry','Try again'):''}</div>${practical&&!passed?`<p class="aj-check-note" role="status">${encouragement(setbacks(attempt))}</p>`:''}${sources(task.sourceIds)}<details class="training-session-options" ${resetConfirm?'open':''}><summary>Lesson options & keyboard help</summary>${soundControl()}<p>Use Tab to reach any control, then Enter or Space. On the panel, arrow keys navigate where supported; Escape goes back. M opens the MxPro menu. FINDR’s text magnifier stays available above.</p>${resetConfirm?`<p>Reset this lesson’s panel and task order? Earlier results and help history will stay recorded.</p>${button('confirm-reset','Reset this lesson')}${button('cancel-reset','Keep practising')}`:button('reset','Restart this lesson')}<p>Standalone emulators and quiz scores are not changed by a course.</p></details>${dock}`;
 }
 function surpriseFinished(c){
  const paid=quizCredits.rankMeta?.surprisePaid===c.surpriseRound;
  return `<a class="training-back" href="#training">Training courses</a><section class="training-finished"><span class="training-complete-mark" aria-hidden="true">✓</span><h1>Surprise Me complete.</h1><p>You passed all ${c.lessons[0].tasks.length} practical tasks.</p><p role="status" data-surprise-result>${paid?'<strong>+200 XP earned.</strong>':busy?'Saving your reward…':'200 XP ready to claim.'} ${esc(surpriseNotice)}</p>${paid?'<a class="primary" href="#training/@profile/arcade">Spend my XP</a> '+button('start-surprise','Try another Surprise Me'):button('claim-surprise','Claim 200 XP','',true)} <a class="secondary" href="#training">Back to training</a></section>`;
 }
 function finished(c,session){const rankReward=session.mode==='quiz'?activityXP(courseRoundXP(progress,c,session.lessonId),'round'):['lesson','final'].includes(session.mode)?lessonRankXP(progress,c,session.lessonId):'';const parked=getResumableLesson(state(),c),s=courseSummary(state(),c),next=nextUnfinished(retakeStages(c),session.lessonId,id=>lessonSummary(state(),c,id).complete),passed=session.queue.filter(t=>t.passed),independent=passed.filter(t=>t.independent).length;return `<a class="training-back" href="#training/${esc(c.id)}">Course overview</a><section class="training-finished"><span class="training-complete-mark" aria-hidden="true">✓</span><div class="eyebrow">${esc(c.model)}</div><h1>${esc(session.title)} complete.</h1>${lessonRecap(c,session)}<p>${session.mode==='quiz'?'You checked your understanding. Your required course progress is unchanged.':'You used the panel and explained what you found.'}</p>${rankReward}${progress&&courseSummary(progress,c).complete?completionBadge(c)+assessmentCard(state(),c):''}<div class="training-outcomes"><span><strong>${independent}</strong> passed independently</span><span><strong>${passed.length-independent}</strong> completed with help</span></div>${roundButtons(c,session.lessonId)}${session.mode==='quiz'&&parked?button('resume-suspended','Resume '+esc(parked.title),`data-lesson-id="${esc(parked.lessonId)}"`,true):''}${session.retakeToken&&retakeOf(state(),c)?button('retake-course','Next retake lesson','',true)+chooseLesson(c,true):session.retakeToken?'<p>Course retake complete. See the number in the centre of your badge.</p>'+button('retake-course','Retake course again'):next?button('start','Continue · '+esc(next.title),`data-lesson-id="${esc(next.id)}"`,true):'<p>This is a practice record, not a qualification or authorisation to operate a live panel.</p>'}${(s.pendingReviews>0||s.skills.some(x=>x.needsPractice))?button('retry-missed','Practise missed skills'):''}<a class="secondary" href="#training/${esc(c.id)}">View course progress</a>${session.retakeToken?'':chooseLesson(c)}</section>`;}
 function markGuidedKey(){
  if(!guideKey)return null;
  const board=app.querySelector('.training-panel');if(!board)return null;
  const control=[...board.querySelectorAll('[data-training-key]:not([disabled])')].find(n=>n.dataset.trainingKey===guideKey)||
   [...board.querySelectorAll('[data-training-select]:not([disabled])')].find(n=>n.dataset.trainingSelect&&guideKey.startsWith(n.dataset.trainingSelect));
  if(control){const fold=control.closest('details');if(fold)fold.open=true;control.classList.add('coach-key');}
  return control||null;
 }
 function conflictBanner(){
  return saveConflict?`<div class="training-save has-error" role="alert"><p>${esc(error)}</p><button type="button" class="secondary" data-training-action="open-saved-progress" ${busy?'disabled':''}>Open saved progress</button></div>`:'';
 }
 function paint(){if(academyPlayer||courseId===academy.id)return;if((courseId==="@standards"||courseId==="@schemes"||courseId==="@general")||!active()||!bank||!state()||surpriseTick||trialOpen())return;if(workshopRoute){workshop.draw();return;}
 if(relayRoute){app.innerHTML='<section class="training-page rw-page">'+machineTabs(true)+renderRelay(fieldRank(progress,bank.courses,quizCredits).earned,quizCredits.rankMeta?.relay)+relayLearning()+'</section>';relay.autostart();return;}
 if(motorRoute){motor.draw();return;}if(boardRoute){creditsBoard.view();return;}if(arenaRoute){renderRoom();return;}if(caseRoute){cases.draw();return;}if(rangeRoute){targetRange.draw();return;}if(cargoRoute){cargo.draw();return;}const oldTask=app.querySelector('[data-training-task-id]')?.dataset.trainingTaskId,oldCourse=app.querySelector('[data-training-course-id]')?.dataset.trainingCourseId;const keepStudyScroll=detail==='session'&&oldTask&&oldCourse===courseId?captureStudyScroll(app):null;const faceZoom=app.querySelector('.training-fire-face')?.dataset.trainingFaceZoom;const viewportSelectors=['.xfp-face-viewport','.twinflex-face-viewport','.cfp-viewport','.sigma-viewport','.minerva-face-viewport','.training-fire-face','.gent-keyboard'];const scrolls=viewportSelectors.map(selector=>({selector,exists:!!app.querySelector(selector),x:app.querySelector(selector)?.scrollLeft||0,y:app.querySelector(selector)?.scrollTop||0}));const c=course(),openQuestion=app.querySelector('.training-question-panel[open]')?app.querySelector('[data-training-task-id]')?.dataset.trainingTaskId:null;try{app.innerHTML=`<section class="training-page" data-training-saving="${busy||!!pending}" data-training-course-id="${esc(c?.id||'')}"${themeAttributes(panelEdition(c))} ${c&&detail==="session"&&getSession(state(),c)?'data-recording-unit="'+esc(getSession(state(),c).lessonId)+'"':c&&/^visit-[123]$/.test(detail)&&c.lessons[Number(detail.at(-1))-1]?'data-recording-unit="'+esc(c.lessons[Number(detail.at(-1))-1].id)+'"':''} data-recording-panel="${panelRecordingId(c,c&&detail==='session'?getSessionCourse(state(),c):c)}">${conflictBanner()}${detail==='profile'?trainingProfile():detail==='surprise-home'?strictEntry():detail==='surprise-play'?strictLesson(strictCourse()):courseId&&!c?'<h1>Course not found</h1><a href="#training">Browse training</a>':c?(detail==='session'?lesson(c):/^visit-[123]$/.test(detail)?(visits.render(c,Number(detail.at(-1))-1)||outline(c)):outline(c)):landing()}${saveConflict?'':saveStatus()}</section>`;if(faceZoom)applyTrainingFaceZoom(app.querySelector('.training-fire-face'),faceZoom);for(const saved of scrolls){const viewport=app.querySelector(saved.selector);if(viewport){if(saved.exists){viewport.scrollLeft=saved.x;viewport.scrollTop=saved.y;}else{const first=viewport.querySelector('[data-training-key]:not([disabled])');if(first){const box=first.getBoundingClientRect(),outer=viewport.getBoundingClientRect();viewport.scrollLeft=Math.max(0,box.left-outer.left-(outer.width-box.width)/2);}}}}coach.decorate();if(!courseId&&!detail)rail.bind();if(visits.active)visits.afterPaint();else{if(!coach.active()&&!lessonTutor.active)markGuidedKey();lessonTutor.afterPaint();}if(openQuestion&&app.querySelector('[data-training-task-id]')?.dataset.trainingTaskId===openQuestion){const details=app.querySelector('.training-question-panel');if(details)details.open=true;}if(keepStudyScroll&&app.querySelector('[data-training-task-id]')?.dataset.trainingTaskId===oldTask)restoreStudyScroll(keepStudyScroll,app);}catch(e){error=e.message;visits.leave();lessonTutor.leave();app.innerHTML=`<section class="training-page"><h1>Let’s reopen this lesson.</h1><p role="alert">${esc(error)}</p><a class="secondary" href="#training/${esc(c?.id||'')}">Course overview</a>${c&&getSession(state(),c)?button('confirm-reset','Restart this lesson safely'): ''}</section>`;}}
 async function settleCourseWallet(before){
  const quizBank=await getRankQuizBank();
  if(!quizBank)return null;
  return rankFileTransaction((saved,practice)=>{
   const credits=revisionRankCredits(practice,quizBank),meta=rankCycle(practice);
   const oldField=fieldRank(before,bank.courses,credits),newField=rankAfter(saved,bank.courses,credits,meta,oldField);
   const settled=settleLevelWallet(meta,oldField,newField);
   if(settled.walletLevel===meta.walletLevel&&settled.walletBase===meta.walletBase&&settled.levelCurve===meta.levelCurve&&settled.longCurveAnchor===meta.longCurveAnchor)return {credits};
   const rankMeta={...settled,arcadeSeq:meta.arcadeSeq+1};
   if(!validRankCycle(rankMeta))throw Error('The course is saved but the wallet update needs to be retried.');
   return {practice:{...practice,rankMeta},revisionAdded:1,credits:{...credits,rankMeta}};
  });
 }
 async function commit(next,{destination,focusKey,focusTask=false,focusAnswer}={}){
  next=checkpointRunningClocks(next,{now:Date.now()});lastClockCheckpointAt=Date.now();
  const operation=++saveSerial,origin=location.hash,originEpoch=epoch,c=course();
  const previous=c&&getSession(progress,c),task=c&&currentTask(progress,c),updated=c&&getSession(next,c);
  const celebrates=task?.kind==='practical'&&previous?.lessonId===updated?.lessonId&&previous?.index===updated?.index&&!currentAttempt(progress,c)?.passed&&currentAttempt(next,c)?.passed;
  const newFeedback=updated?.feedback&&updated.feedback.attemptNumber!==previous?.feedback?.attemptNumber||updated?.feedback&&previous?.phase==='task';
  busy=true;pending=next;error='';paint();try{let saved=await store.save(next);if(operation!==saveSerial)return;if(pauseRequestedAt!==null){const at=pauseRequestedAt;if(c&&clockStatus(saved,c).running){pending=setSessionClock(saved,c,'pause',{now:at});saved=await store.save(pending);if(operation!==saveSerial)return;}pauseRequestedAt=null;}const checkRank=c&&c.id!==SURPRISE_ID&&['lesson','final','quiz'].includes(updated?.mode)&&location.hash===origin&&epoch===originEpoch&&updated.lessonId&&(newFeedback&&updated.feedback?.correct||updated.phase==='complete'&&previous?.phase!=='complete');const rankBefore=checkRank?fieldRank(progress,bank.courses,quizCredits):null;
   if(checkRank){const reward=await settleCourseWallet(progress);if(operation!==saveSerial)return;if(reward?.credits)quizCredits=reward.credits;}
   progress=saved;pending=null;busy=false;if(c?.id===SURPRISE_ID&&updated?.phase==='complete'&&previous?.phase!=='complete'&&location.hash===origin&&epoch===originEpoch){void feedbackSound.play('complete');await awardSurprise();return;}if(rankBefore)onRankChange();if(rankBefore){const nextRank=fieldRank(saved,bank.courses,quizCredits);if(nextRank.index>rankBefore.index){notifyRank('Level '+nextRank.level+' unlocked');onLevelUp(nextRank.level);}}if(location.hash===origin&&epoch===originEpoch){if(updated?.phase==='complete'&&previous?.phase!=='complete')void feedbackSound.play('complete');else if(newFeedback)void feedbackSound.play(updated.feedback.correct?'success':'retry');}if(destination&&location.hash===origin&&location.hash!==destination){location.hash=destination;return;}paint();if(celebrates&&location.hash===origin&&epoch===originEpoch){const feedback=app.querySelector('#training-feedback');feedback?.classList.add('training-practical-celebrate');app.querySelector('[data-training-action="next"]')?.focus({preventScroll:true});feedback?.scrollIntoView({block:'nearest',behavior:'instant'});return;}if(focusAnswer&&location.hash===origin&&epoch===originEpoch){const nextButton=app.querySelector('[data-training-action=next]:not([disabled])'),answer=[...app.querySelectorAll('[data-training-option]')].find(el=>el.dataset.trainingOption===focusAnswer);(nextButton||answer)?.focus({preventScroll:true});nextButton?.scrollIntoView({block:'nearest',behavior:'instant'});}if(focusKey){const el=[...app.querySelectorAll('[data-training-key]')].find(e=>e.dataset.trainingKey===focusKey&&!e.disabled);(el||app.querySelector('.training-panel'))?.focus({preventScroll:true});}if(focusTask){const el=app.querySelector('[data-tutor-page] h1,#training-task');if(el){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'});}}}catch(e){if(operation!==saveSerial)return;busy=false;saveConflict=e.code==='TRAINING_PROGRESS_CONFLICT';error=e.message||'Progress has not saved. Keep this page open and retry.';paint();}
 }
 function ensureSnapshot(next,c){const task=currentTask(next,c),attempt=currentAttempt(next,c);if(task?.kind!=='practical'||attempt.simulatorState)return next;let snapshot;const priorId=task.simulator.continueFromTaskId;if(priorId){const session=getSession(next,c),prior=session.queue.slice(0,session.index).reverse().find(i=>i.taskId===priorId&&i.passed&&i.simulatorState),priorTask=tasks(getSessionCourse(next,c)).find(t=>t.id===priorId);if(prior&&priorTask?.simulator?.id===task.simulator.id)snapshot=structuredClone(prior.simulatorState);}return saveSimulatorState(next,c,snapshot||createSimulation(task));}
 function legacyRestoreProfile(file,quizBank){
  const prior=createProgress();
  const eligible=new Map(file.courses.map(row=>{
   const course=bank.courses.find(c=>c.id===row.id&&c.version===row.version&&(c.contentRevision??1)===row.revision&&!c.authorSupplied&&!c.libraryPackId);
   return [row.id,course?{course,row}:null];
  }));
  const merged=mergeRankCoursePasses(prior,file.courses,bank.courses);
  for(const match of eligible.values())if(match)restoreCourseAwards(merged.progress,match.course,{},match.row.awards);
  const copyIDs=(key,items)=>{
   const ids=new Set(items.map(x=>x.id));
   return (file[key]??[]).filter(id=>ids.has(id));
  };
  const quizzes=copyIDs('quizzes',[...(quizBank.quizzes??[]),...(quizBank.callouts??[])]),mocks=copyIDs('mocks',quizBank.mocks??[]),papers=copyIDs('papers',quizBank.papers??[]);
  const rankAwards={};
  for(const [kind,ids]of [['quiz',quizzes],['mock',mocks],['paper',papers]])rankAwards[kind]=Object.fromEntries(ids.map(id=>[id,savedRevisionXP({rankAwards:file.awards},kind,id)]));
  return {training:merged.progress,revision:{...emptyFessStore(),rankMeta:rankCycle(file.version===3?file:null),rankQuizCredits:quizzes,rankMockCredits:mocks,rankPaperCredits:papers,rankAwards},
   skipped:merged.skipped+file.quizzes.length-quizzes.length+file.papers.length-papers.length+(file.mocks?.length??0)-mocks.length};
 }
 function checkRestoreCatalogue(courseLibrary){
  const built=new Set(bank.courses.filter(c=>!c.authorSupplied&&!c.libraryPackId&&!c.includedCourse).map(c=>c.id));
  const bundled=new Set(bank.courses.filter(c=>c.includedCourse).map(c=>c.id)),used=new Set();
  for(const {pack} of courseLibrary.packs)for(const c of pack.courses){
   if(bundled.has(c.id))continue;
   if(built.has(c.id)||used.has(c.id))throw Error('Two courses in this backup have the same ID as each other or a built-in course. Nothing changed.');
   used.add(c.id);
  }
 }
 async function rankFileAction(action,file){
  if(disabled())return;
  const token=epoch;
  libraryBusy=true;rankNotice=action==='restore'?'Checking save…':'Preparing backup…';paint();
  try{
   if(action==='restore'){
    rankRestorePlan=null;
    if(file.size>MAX_RANK_FILE)throw Error('That file is too large for a FINDR profile backup. Nothing changed.');
    let parsed;try{parsed=JSON.parse(await file.text());}catch{throw Error('This file is not a readable FINDR backup. Nothing changed.');}
    const data=validateRankFile(parsed);
    if(data.version===4)checkRestoreCatalogue(data.profile.courseLibrary);
    if(token!==epoch)return;
    rankRestorePlan={data,name:file.name,token};
    rankNotice='Save checked. Confirm to replace the local profile.';
   }else{
    const {progress:saved,practice,courseLibrary,previous}=await rankFileTransaction(undefined,{full:true,recovery:action==='recovery'});
    if(token!==epoch)return;
    if(action==='recovery'&&!previous)throw Error('There’s no earlier profile change to recover from on this device.');
    const payload=previous??createFullRankFile(saved,practice,courseLibrary);
    validateFullRankFile(payload);
    if(new TextEncoder().encode(JSON.stringify(payload,null,2)).byteLength>MAX_RANK_FILE)throw Error('This saved profile is over 20 MB and can’t be exported as one file.');
    downloadJSON(payload,(action==='recovery'?'findr-recovery-':'findr-profile-')+new Date().toISOString().slice(0,10)+'.json');
    rankNotice=action==='recovery'?'Profile recovery copy downloaded.':'Full profile backup downloaded.';
   }
  }catch(e){if(token===epoch)rankNotice=e.message||'Could not open the save.';}
  finally{
   libraryBusy=false;paint();
   if(token===epoch)app.querySelector(action==='restore'&&rankRestorePlan?'[data-training-action="rank-restore-confirm"]':'[data-training-action="rank-backup"]')?.focus({preventScroll:true});
  }
 }
 async function confirmProfileRestore(){
  if(disabled()||!rankRestorePlan||rankRestorePlan.token!==epoch)return;
  const plan=rankRestorePlan;
  libraryBusy=true;rankNotice='Loading saved profile…';paint();
  try{
   const quizBank=await getRankQuizBank();
   if(!quizBank)throw Error('Open FINDR’s quiz pack before restoring. Nothing changed.');
   if(plan.token!==epoch)return;
   const profile=plan.data.version===4?plan.data.profile:legacyRestoreProfile(plan.data,quizBank);
   const restored=await rankFileTransaction((saved,practice,courseLibrary)=>{
    const next={...profile.revision,rankMeta:{...rankCycle(profile.revision),restoreEpoch:crypto.randomUUID()}};
    return {progress:profile.training,practice:next,courseLibrary:profile.courseLibrary,added:1,revisionAdded:1,
     archiveKey:RECOVERY_KEY,archive:createFullRankFile(saved,practice,courseLibrary)};
   },{full:true});
   rankRestorePlan=null;advanceAsk=false;prestigeAsk=false;resetRankPlan=null;resetRankDone=false;resetRankNotice='';
   quizCredits=revisionRankCredits(restored.practice,quizBank);
   progress=await store.load();
   if(profile.courseLibrary)bank=await library.load();
   courseDeck=rotateOffers('training');courseDeckReady=false;
   rankNotice=profile.skipped?'Save loaded. A few old records no longer match this version of FINDR.':'Saved profile loaded. It replaced the previous local profile.';
   onRankChange();
  }catch(e){rankNotice=e.message||'The saved profile could not be loaded.';}
  finally{libraryBusy=false;paint();app.querySelector('[data-training-action="rank-restore"]')?.focus({preventScroll:true});}
 }
 async function handle(action,target){
  if(action.startsWith('trial-')){await runTrial(action.slice(6));return;}
  if(action==='retake-course'){await startRetake(course(),target.dataset.lessonId);return;}
  if(action==='start-surprise'){await openSurprise();return;}
  if(action==='start-strict-surprise'){rushSound.prime();await startStrict(Number(target.dataset.count));return;}
  if(action==='surprise-resume'){rushSound.prime();location.hash=surprisePlay;return;}
  if(action==='surprise-forfeit'){forfeitAsk=true;paint();return;}
  if(action==='surprise-forfeit-no'){forfeitAsk=false;paint();return;}
  if(action==='surprise-forfeit-yes'){if(forfeitAsk)await playStrict(null,true);return;}
  if(action==='surprise-sound'){rushSound.toggle();paint();return;}
  if(action==='claim-surprise'){await awardSurprise();return;}
  if(action==='prestige-ask'){if(!disabled()){prestigeAsk=true;paint();app.querySelector('.training-prestige-confirm button')?.focus();}return;}
  if(action==='prestige-cancel'){prestigeAsk=false;paint();return;}
  if(action==='prestige-confirm'){await advanceOrPrestige(true);return;}
  if(action==='advance-ask'){if(!disabled()){advanceAsk=true;paint();app.querySelector('[data-training-action=advance-confirm]')?.focus();}return;}
  if(action==='advance-cancel'){advanceAsk=false;paint();return;}
  if(action==='advance-confirm'){await advanceOrPrestige(false);return;}
  if(action==='rank-reset-open'){await openRankReset();return;}
  if(action==='rank-reset-cancel'){resetRankPlan=null;resetRankNotice='';paint();app.querySelector('[data-training-action="rank-reset-open"]')?.focus({preventScroll:true});return;}
  if(action==='rank-reset-confirm'){await confirmRankReset();return;}
  if(action==='rank-check-locker'){if(!disabled()&&detail==='profile')shop.open(target,false,'owned');return;}
  if(action==='rank-backup'){await rankFileAction('backup');return;}
  if(action==='rank-recovery'){await rankFileAction('recovery');return;}
  if(action==='rank-restore-cancel'){rankRestorePlan=null;rankNotice='Restore cancelled. Nothing changed.';paint();return;}
  if(action==='rank-restore-confirm'){await confirmProfileRestore();return;}
  if(action==='rank-restore'){app.querySelector('#training-rank-file')?.click();return;}
  if(action==='resume-course'){const targetCourse=bank.courses.find(c=>c.id===target.dataset.courseId);if(!targetCourse||disabled())return;await commit(lockCourseOffer(state(),startLesson(state(),targetCourse,target.dataset.lessonId,{restart:false}),targetCourse,courseDeck),{destination:`#training/${targetCourse.id}/session`});return;}
  if(action==='sound-toggle'){try{await feedbackSound.setMuted(!feedbackSound.muted);preferenceError='';}catch(e){preferenceError=e.message;}paint();return;}
  if(action.startsWith('clock-')){const c=course();if(!c||disabled())return;const command=action.slice(6),round=getQuizRounds(getSessionCourse(state(),c)).find(r=>r.id===getSession(state(),c)?.lessonId);await commit(setSessionClock(state(),c,command,{durationSeconds:round?.suggestedSeconds||120}));return;}
  if(action==='quiz-round'){const c=course();if(!c||disabled())return;guideText='';guideKey='';await commit(startQuizRound(state(),c,target.dataset.roundId,{restart:true}),{destination:`#training/${c.id}/session`,focusTask:true});return;}

  if(action.startsWith('library-')||['import-file','import-url','preview-import','apply-import','export-template','export-pack'].includes(action)){await handleLibrary(action,target);return;}
  if(action==='show-evidence'){const evidence=app.querySelector('.training-sources:not(.training-menu-drills):not(.training-priority-practice)');if(evidence){evidence.open=true;evidence.querySelector('summary')?.focus({preventScroll:true});evidence.scrollIntoView({block:'start',behavior:'instant'});}return;}
  if(action==='find-priority-lesson'){const stage=[...app.querySelectorAll('[data-training-stage]')].find(el=>el.dataset.trainingStage===target.dataset.priorityLesson);const heading=stage?.querySelector('h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'center',behavior:'instant'});}return;}
  if(action==='browse'){app.querySelector('#training-manufacturers')?.scrollIntoView({block:'start',behavior:'instant'});app.querySelector('#training-course-query')?.focus({preventScroll:true});return;}
  if(action==='clear-course-search'){manufacturerFilter='';courseQuery='';const q=app.querySelector('#training-course-query'),filter=app.querySelector('#training-manufacturer-filter');if(q)q.value='';if(filter)filter.value='';refreshCourseResults();q?.focus();return;}
  if(action==='retry-load'){loading=null;await render(courseId,detail);return;}
  if(action==='open-saved-progress'&&saveConflict&&!busy){
   busy=true;paint();
   try{
    progress=await store.load();pending=null;saveConflict=false;error='';pauseRequestedAt=null;
    if(detail==='session'&&course()&&!getSession(progress,course())){
     location.hash='#training/'+courseId;return;
    }
    onRankChange();
   }catch(e){error=e.message;}
   finally{busy=false;paint();}
   return;
  }
  if(action==='retry-save'&&pending&&!saveConflict){await commit(pending);return;}
  if(disabled())return;const c=course();if(!c)return;
  if(action==='start'||action==='choose-lesson'||action==='start-next'||action==='resume-suspended'){const id=target.dataset.lessonId||target.dataset.nextLesson,savedSession=state().courses[c.id]?.lessonSessions?.[id],currentSession=getSession(state(),c),restoring=action==='resume-suspended'||savedSession&&savedSession.phase!=='complete'||currentSession?.lessonId===id&&currentSession.phase!=='complete';guideText='';guideKey='';resetConfirm=false;let next=startLesson(state(),c,id,{restart:!restoring&&lessonSummary(state(),c,id).complete});next=await ensureSnapshot(lockCourseOffer(state(),next,c,courseDeck),c);await commit(next,{destination:`#training/${c.id}/session`});return;}
  if(action==='retry-missed'){guideText='';guideKey='';await commit(await ensureSnapshot(retryMissed(state(),c),c),{destination:`#training/${c.id}/session`});return;}
  if(action==='reset'){resetConfirm=true;paint();return;}if(action==='cancel-reset'){resetConfirm=false;paint();return;}
  if(action==='confirm-reset'){
   guideText='';guideKey='';resetConfirm=false;
   await commit(ensureSnapshot(restartCurrentLesson(state(),c),c));
   return;
  }
  const task=currentTask(state(),c),attempt=currentAttempt(state(),c);if(!task)return;
  if(action==='check'||action==='answer'){await commit(recordAttempt(state(),c,{answer:target.dataset.trainingOption,simulatorState:attempt.simulatorState|| (task.kind==='practical'?createSimulation(task):undefined),verify:checkSimulation}),{focusAnswer:action==='answer'?target.dataset.trainingOption:null});return;}
  if(action==='retry'){guideText='';guideKey='';await commit(retryTask(state(),c));return;}
  if(action==='next'){guideText='';guideKey='';await commit(await ensureSnapshot(markRetake(nextTask(state(),c),c),c),{focusTask:true});return;}
  if(['hint','guide','solution'].includes(action)){
   if(!canAsk(task,attempt))return;
   const contextEpoch=epoch,taskId=task.id;
   await commit(recordHelp(state(),c,action));
   if(action==='hint'&&epoch===contextEpoch&&currentTask(state(),c)?.id===taskId){
    const aside=app.querySelector('.training-hint');
    if(aside){aside.tabIndex=-1;aside.focus({preventScroll:true});aside.scrollIntoView({block:'center',behavior:'instant'});}
   }
   if(action==='guide'&&task.kind==='practical'&&!pending&&epoch===contextEpoch&&currentTask(state(),c)?.id===taskId){busy=true;paint();try{const hint=await demoHint(task,attempt.simulatorState||createSimulation(task));if(epoch===contextEpoch&&currentTask(state(),c)?.id===taskId){guideKey=hint?.key||'';guideText=hint?`Next, choose “${hint.label}”. Then look at what changed.`:'Check the selected record against the task, or open the documented route below.';}}finally{busy=false;paint();const target=markGuidedKey();if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',inline:'nearest'});}}}}
 }
 app.addEventListener('click',e=>{if(!active()||cases.handle(e)||cargo.handle(e)||targetRange.handle(e)||creditsBoard.click(e)||motor.handle(e)||shop.handle(e)||relay.handle(e)||arcade.handle(e))return;const zoom=e.target.closest('[data-training-face-action]');if(zoom&&!zoom.disabled){e.preventDefault();applyTrainingFaceZoom(zoom.closest('.training-fire-face'),zoom.dataset.trainingFaceAction);return;}const target=e.target.closest('[data-training-action],[data-training-key]');if(!target||target.disabled)return;e.preventDefault();const run=target.dataset.trainingKey?(target.closest('.findr-trial-dialog')?runTrial('key',target.dataset.trainingKey):press(target.dataset.trainingKey)):handle(target.dataset.trainingAction,target);Promise.resolve(run).catch(err=>{error=err.message;paint();});});
 async function press(key){
  if(visits.active)return visits.press(key);
  if(lessonTutor.active)return lessonTutor.press(key);
  if(detail==='surprise-play'){rushSound.prime();return playStrict(key);}
  if(coach.active())return coach.press(key);
  if(disabled())return;
  const c=course(),task=c&&currentTask(state(),c),attempt=c&&currentAttempt(state(),c);
  if(task?.kind!=='practical'||attempt.passed)return;
  const before=attempt.simulatorState||createSimulation(task),after=transitionSimulation(task,before,key);
  if(same(before,after)){
   if(setbacks(attempt)<threshold&&controlsFor(task,before).some(b=>!b.disabled&&b.id===key)){
    const next=saveSimulatorState(state(),c,before);
    const entry=currentAttempt(next,c);
    entry.rejectedKeys=Number.isSafeInteger(entry.rejectedKeys)?entry.rejectedKeys+1:1;
    await commit(next,{focusKey:key});
   }
   return;
  }
  guideText='';guideKey='';
  // Use the existing exact task verifier. Save the winning panel snapshot and
  // its attempt together so a refresh can never lose or re-award that pass.
  const next=checkSimulation(task,after)
   ?recordAttempt(state(),c,{simulatorState:after,verify:checkSimulation})
   :saveSimulatorState(state(),c,after);
  await commit(next,{focusKey:key});
 }
 app.addEventListener('submit',e=>creditsBoard.submit(e));
 app.addEventListener('change',e=>{if(rangeRoute)targetRange.change?.(e);if(cargoRoute)cargo.change?.(e);});
 app.addEventListener('keydown',e=>{if(rangeRoute&&targetRange.keyboard?.(e)||cargoRoute&&cargo.keyboard?.(e))return;if(!active()||!e.target.closest('.training-panel')||e.altKey||e.ctrlKey||e.metaKey||e.key==='Tab'||(e.key==='Enter'&&e.target.closest('button')))return;if(e.target.closest('.findr-trial-dialog')){const run=bonusCurrent(),task=run&&bonusTask(run)?.task,key=task&&simulatorKey(task,e.key);if(key){e.preventDefault();void runTrial('key',key);}return;}if(coach.active()){const key=coach.keyboard(e.key);if(key){e.preventDefault();coach.press(key);}return;}const c=course(),task=visits.task||(c&&currentTask(state(),c));if(task?.kind!=='practical')return;const key=simulatorKey(task,e.key);if(key){e.preventDefault();press(key).catch(err=>{error=err.message;paint();});}});
 // Serialize lightweight panel checkpoints through the same guarded store as
 // other courses. Rank and wallet work runs only on a newly credited pass.
 let academyPlayer=null,academyQueue=Promise.resolve();
 function saveAcademy(next,earned){
  const write=async()=>{
   const before=progress;
   const saved=await store.save(next);
   progress=saved;
   if(!earned)return;
   const old=fieldRank(before,bank.courses,quizCredits);
   const reward=await settleCourseWallet(before);
   if(reward?.credits)quizCredits=reward.credits;
   onRankChange();
   const now=fieldRank(saved,bank.courses,quizCredits);
   if(now.index>old.index)onLevelUp(now.level);
  };
  const result=academyQueue.then(write);
  academyQueue=result.catch(()=>{});
  return result;
 }
 function leaveAcademy(){generalCleanup?.();generalCleanup=null;rail.reset();visits.leave();lessonTutor.leave();academyPlayer?.destroy();academyPlayer=null;}
 async function render(id='',view=''){
  leaveAcademy();
  if(id===legacyId&&!view)id=academy.id;
  leaveNewArcade();shop.leave();motor.leave();creditsBoard.exit();workshopRoute=id==='@profile'&&view==='break-room';relayRoute=id==='@profile'&&view==='relay';targetRange.leave();cargo.leave();cargoRoute=id==='@profile'&&view==='classic-cargo';rangeRoute=id==='@profile'&&view==='classic-range';caseRoute=id==='@profile'&&['cases','cargo'].includes(view);arenaRoute=id==='@profile'&&['range','arena3d'].includes(view);motorRoute=id==='@profile'&&view==='garage';boardRoute=id==='@profile'&&view==='leaderboard';closeTrial();pendingTrialLevel=0;coach.reset();surpriseTick=false;forfeitAsk=false;resetRankPlan=null;resetRankNotice='';resetRankDone=false;error='';if(id!=='@surprise')rushSound.stop();if(!id){courseDeck=rotateOffers('training');courseDeckReady=false;}
  courseId=id==='@surprise'?(view==='play'?STRICT_SURPRISE_ID:''):['shared','@profile'].includes(id)?'':id;detail=id==='@surprise'?(view==='play'?'surprise-play':'surprise-home'):id==='@profile'?'profile':id==='shared'?'shared':id===SURPRISE_ID?'session':view;guideText='';guideKey='';resetConfirm=false;const token=++epoch;
  if(id==="@general"){
   app.innerHTML='<section class="training-page"><p role="status">Opening your lesson…</p></section>';
   try{
    if(!['eml','fire','cctv','intruder','access','extinguishers','network'].includes(view))throw Error('Choose a general course.');
    const {mountGeneral}=await import('./academy-general.mjs');
    if(token===epoch&&active())generalCleanup=mountGeneral(app,view);
   }catch(error){
    if(token===epoch&&active())app.innerHTML='<section class="training-page"><a href="#training">‹ All courses</a><p role="alert">This lesson couldn’t open. Return to training and try again.</p></section>';
   }
   return;
  }
  if(id==="@standards"){standards.render(view);return;}
  if(id==="@schemes"){schemes.render(view);return;}
  app.innerHTML='<section class="training-page"><h1>Training courses</h1><p role="status">Opening your courses…</p></section>';
  try{if(!loading)loading=(async()=>{bank=await library.load();progress=await store.load();try{await feedbackSound.load();}catch(e){preferenceError='Sound stays off: your preference could not be opened.';}})();await loading;await academyQueue;if(token!==epoch)return;if(!courseDeckReady){courseDeck.plan(courseOfferRows(state(),bank.courses));courseDeckReady=true;}if(detail==='profile'||courseId===SURPRISE_ID||id==='@surprise'){if(id==='@surprise'&&!busy)progress=await store.load();const latest=await refreshQuizCredits();if(token!==epoch)return;if(latest)quizCredits=latest;}const c=course();
   if(courseId===academy.id){
    if(!c)throw Error('The Vigilon Plus course pack is missing. Finish updating FINDR and try again.');
    if(pending)throw Error('Save your open training changes before starting the academy.');
    const [{mountAcademy},{renderPanel},credits]=await Promise.all([import('./academy-player.mjs?findr_release=0.47.87'),import('./academy-plus-panel.mjs?findr_release=0.47.87'),refreshQuizCredits(),prepareCourseMenuMap(c,fetcher).catch(()=>{})]);
    if(token!==epoch)return;
    if(credits)quizCredits=credits;
    academyPlayer=mountAcademy({app,course:c,modules,adapter:plus,renderPanel,initial:progress,save:saveAcademy,
     legacyId,deck:courseDeck,resume:detail==='session',menuRecall:renderCourseMenuDrills(c)});
    return;
   }
   if(c){const sessionCourse=getSessionCourse(state(),c);await prepareTrainingSimulators([...new Set([...courseSimulatorIds(c),...tasks(sessionCourse).filter(t=>t.kind==='practical').map(t=>t.simulator.id)])],fetcher);if(c.id!==SURPRISE_ID)await prepareCourseMenuMap(c,fetcher).catch(()=>{});}if(token===epoch){
    if(boardRoute){creditsBoard.enter();return;}
    paint();
    if(detail==='profile'&&view==='shop'){const trigger=app.querySelector('.locker-shop-entry');if(trigger)shop.open(trigger);}
    if(detail==='profile'&&view==='arcade'){
     const arcadeHeading=app.querySelector('.rw-tabs');
     if(arcadeHeading){arcadeHeading.tabIndex=-1;arcadeHeading.style.scrollMarginTop=((document.querySelector('body > .header')?.getBoundingClientRect().height??0)+12)+'px';arcadeHeading.focus({preventScroll:true});arcadeHeading.scrollIntoView({block:'start',behavior:'instant'});}
    }
    if(c?.id===SURPRISE_ID&&!c.surpriseStrict&&getSession(progress,c)?.phase==='complete'&&quizCredits.rankMeta?.surprisePaid!==c.surpriseRound)await awardSurprise();
   }}catch(e){loading=null;error=e.message;if(token===epoch&&active())app.innerHTML=`<section class="training-page"><h1>Training courses</h1><p role="alert">${esc(error)}</p><button class="primary" data-training-action="retry-load">Try again</button><a class="secondary" href="#quizzes">Quiz practice</a></section>`;}
 }
 let headerBank;
 async function headerRankSnapshot(){
  if(!headerBank)headerBank=library.load().catch(error=>{headerBank=null;throw error;});
  const [catalogue,saved,credits]=await Promise.all([headerBank,store.exportSaved().then(raw=>pauseRestoredClocks(raw??createProgress())),refreshQuizCredits()]);
  return {courses:catalogue.courses,progress:saved,revision:credits??{}};
 }
 return{render,headerRankSnapshot,paintHeaderRack,leave(){leaveAcademy();leaveNewArcade();motor.leave();motorRoute=false;creditsBoard.exit();boardRoute=false;targetRange.leave();rangeRoute=false;cargo.leave();cargoRoute=false;shop.leave();closeTrial();pendingTrialLevel=0;pauseClock();feedbackSound.stop();rushSound.stop();surpriseTick=false;epoch++;guideText='';guideKey='';importAbort?.abort();},getProgress:()=>state()};
}
