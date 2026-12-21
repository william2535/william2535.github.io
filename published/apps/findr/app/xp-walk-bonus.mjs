export const XP_WALK_BONUS_REWARD = 10_000;
export const XP_WALK_BONUS_DURATION = 60_000;
export const BONUS_SCENARIOS = Object.freeze({
  'walk-test': ['Enter Walk Test','Find and enter Walk Test on the demo panel.'],
  'active-fault': ['Spot the active fault','Which fault is active right now?'],
  'zone-check': ['Find the right zone','Which zone is the upstairs office?'],
  isolations: ['Check isolations','Which area is currently isolated?'],
  'device-address': ['Read back a device','What address belongs to the lobby smoke detector?'],
});
const detail = {
  'active-fault': {menu:'Fault status', display:'ACTIVE: Stair detector • Log only: Lobby call point', answers:['Lobby call point','Stair detector','Stockroom sounder'], correct:'Stair detector'},
  'zone-check': {menu:'Zone directory', display:'Zone 1: Reception • Zone 2: Workshop • Zone 3: Upstairs office', answers:['Zone 1','Zone 2','Zone 3'], correct:'Zone 3'},
  isolations: {menu:'Isolation status', display:'Loading bay: Isolated • Office: Normal • Canteen: Normal', answers:['Office','Loading bay','Canteen'], correct:'Loading bay'},
  'device-address': {menu:'Device list', display:'L1/014: Lobby smoke • L1/041: Kitchen heat • L2/014: Hallway smoke', answers:['L1/041','L2/014','L1/014'], correct:'L1/014'},
};
export function menuFor(screen, scenario) {
  const challenge = detail[scenario];
  if (screen === 'home') return {title:'SYSTEM NORMAL',items:['View status','Test & practice','Settings']};
  if (screen === 'View status') return challenge
    ? {title:'SYSTEM STATUS',items:['Overview',challenge.menu,'Event log']}
    : {title:'SYSTEM STATUS',items:['All zones available','No simulated faults']};
  if (challenge && screen === challenge.menu) return {title:challenge.display,items:challenge.answers};
  if (screen === 'Test & practice') return {title:'TEST & PRACTICE',items:['Lamp test','Walk test','Sounder preview']};
  return {title:'SETTINGS',items:['Display','Volume']};
}

export function advanceWalkPanel(screen, cursor, action, scenario = 'walk-test') {
  const menu = menuFor(screen, scenario);
  if (action === 'up' || action === 'down') return { screen, cursor: (cursor + menu.items.length + (action === 'up' ? -1 : 1)) % menu.items.length };
  if (action === 'back') return { screen: 'home', cursor: 0 };
  if (action !== 'enter') return {screen,cursor};
  const chosen = menu.items[cursor], challenge = detail[scenario];
  if (challenge && screen === challenge.menu) return chosen === challenge.correct ? {screen,cursor,success:true} : {screen,cursor,incorrect:true};
  if (!challenge && chosen === 'Walk test') return {screen,cursor,success:true};
  if (['View status','Test & practice','Settings',challenge?.menu].includes(chosen) && chosen) return { screen: chosen, cursor: 0 };
  return { screen, cursor };
}

function body(state, panel, now) {
  if (state.claimed) return '<p class="findr-walk-bonus__message">Challenge complete. +10,000 XP claimed. Reach a new level and match three FINDR logos to play again.</p>';
  if (!state.unlocked) return '<p class="findr-walk-bonus__message">Locked. Match three FINDR logos to unlock this challenge.</p>';
  if (state.expired || !(state.deadline > now)) {
    const expired = state.expired || state.deadline > 0;
    const assigned = Object.hasOwn(BONUS_SCENARIOS,state.scenario) ? BONUS_SCENARIOS[state.scenario] : null;
    return `${assigned?`<p class="findr-walk-bonus__mission">Your draw: <strong>${assigned[0]}</strong></p>`:''}
    <p class="findr-walk-bonus__message">${expired ? 'Time’s up. Retry here, or match three FINDR logos to restart the same challenge.' : 'You have 60 seconds once you start, with 10,000 XP for a clear. One reward per level.'} The timer keeps running if you leave.</p>
    <div class="findr-walk-bonus__choices"><button type="button" data-walk-bonus-action="start">${expired?'Retry challenge':assigned?'Start challenge':'Draw and start challenge'}</button></div>`;
  }
  const scenario = Object.hasOwn(BONUS_SCENARIOS,state.scenario) ? state.scenario : 'walk-test';
  const menu = menuFor(panel.screen,scenario);
  const seconds = Math.max(0, Math.ceil((state.deadline-now)/1000));
  const keys = [['up','↑','Up'],['down','↓','Down'],['back','Back','Back to main menu'],['enter','Enter','Enter selected item']];
  return `<div class="findr-walk-bonus__clock"><span class="findr-walk-bonus__clock-label">TIME LEFT</span>
    <span role="timer" aria-label="Time left" data-walk-bonus-clock>${clockLabel(seconds)}</span>
    <div class="findr-walk-bonus__track" aria-hidden="true"><span data-walk-bonus-bar></span></div></div>
    <p class="findr-walk-bonus__mission">${BONUS_SCENARIOS[scenario][1]}</p><div class="findr-walk-bonus__face">
    <div class="findr-walk-bonus__facehead"><span>FINDR • DEMO PANEL</span><span>SIMULATION</span></div>
    <div class="findr-walk-bonus__screen" aria-live="polite"><strong>${menu.title}</strong>${menu.items.map((item,i)=>`<span${panel.cursor===i?' class="selected"':''}>${panel.cursor===i?'▸':'  '} ${item}</span>`).join('')}</div>
    <div class="findr-walk-bonus__keys">${keys.map(([id,name,label])=>`<button type="button" data-walk-bonus-action="${id}" aria-label="${label}">${name}</button>`).join('')}</div>
  </div>`;
}
const clockLabel = sec => Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
const initialPanel = () => ({screen:'home', cursor:0});
export function renderXpWalkBonus(state = {}, now = Date.now()) {
  return `<section class="findr-walk-bonus${state.unlocked && !state.claimed ? ' findr-walk-bonus--unlocked' : ''}" aria-labelledby="findr-walk-bonus-heading">
    <div class="findr-walk-bonus__heading"><h2 id="findr-walk-bonus-heading">${state.unlocked && !state.claimed ? 'BONUS!' : 'Bonus Lab'}</h2><span>+10,000 XP</span></div>
    <button type="button" class="findr-walk-bonus__exit" data-walk-bonus-action="exit" hidden>Back to Arcade</button>
    <p class="findr-walk-bonus__note">Fictional training panel. Not a procedure for a real system.</p>
    <div data-walk-bonus-body>${body(state,initialPanel(),now)}</div>
    <p role="status" data-walk-bonus-status></p>
  </section>`;
}

export function createXpWalkBonusController({app,getState,start,claim,onRankChange=()=>{},clock=Date.now}) {
  let interval = 0, panel = initialPanel(), attempt = 0, busy = false, fullscreen = false;
  const stageFor = () => app.querySelector('.findr-walk-bonus');
  const setViewport = (stage, state) => {
    stage.classList.toggle('findr-walk-bonus--fullscreen', fullscreen);
    stage.querySelector('[data-walk-bonus-action="exit"]').hidden = !fullscreen;
    const title = stage.querySelector('h2');
    title.textContent = state.claimed ? (fullscreen ? 'BONUS CLEARED!' : 'Bonus Lab')
      : fullscreen && state.deadline > 0 && state.deadline <= clock() ? 'TIME’S UP' : state.unlocked ? 'BONUS!' : 'Bonus Lab';
  };
  const updateClock = (stage, deadline) => {
    const remaining = Math.max(0, deadline-clock());
    const seconds = Math.ceil(remaining/1000);
    const timer = stage.querySelector('[data-walk-bonus-clock]');
    if (!timer) return;
    const label = clockLabel(seconds);
    if (timer.textContent !== label) timer.textContent = label;
    stage.dataset.heat = seconds<=10 ? 'final' : seconds<=20 ? 'hurry' : 'ready';
    stage.querySelector('[data-walk-bonus-bar]').style.transform = 'scaleX('+Math.min(1,remaining/XP_WALK_BONUS_DURATION)+')';
  };
  const leave = () => {
    fullscreen = false;
    refresh(getState());
    const stage = stageFor();
    if (stage) {
      const next = stage.querySelector('[data-walk-bonus-action="expand"], [data-walk-bonus-action="start"]') || stage.querySelector('h2');
      next.setAttribute('tabindex', next.matches('button')?'0':'-1');
      next.focus();
    }
  };
  app.addEventListener('keydown',event=>{
    const stage=stageFor();
    if (!fullscreen || !stage?.contains(event.target)) return;
    if (event.key==='Escape') { event.preventDefault(); leave(); }
    if (event.key==='Tab') {
      const controls=Array.from(stage.querySelectorAll('button:not([hidden]):not([disabled])'));
      const first=controls[0],last=controls.at(-1);
      if (event.shiftKey&&event.target===first) {event.preventDefault();last?.focus();}
      else if (!event.shiftKey&&event.target===last) {event.preventDefault();first?.focus();}
    }
  });
  const stop = () => { if (interval) clearInterval(interval); interval = 0; };
  const refresh = (state, focusAction) => {
    const section = app.querySelector('[data-walk-bonus-body]');
    if (!section) { fullscreen = false; stop(); return; }
    const stage = stageFor();
    if (state.deadline !== attempt) { attempt = state.deadline; panel = initialPanel(); }
    const live = !state.expired && !state.claimed && state.deadline > clock();
    section.innerHTML = body(state, panel, clock());
    if (live && !fullscreen) section.insertAdjacentHTML('beforeend','<button type="button" class="findr-walk-bonus__expand" data-walk-bonus-action="expand">Open fullscreen</button>');
    setViewport(stage,state);
    if (live) updateClock(stage,state.deadline);
    else delete stage.dataset.heat;
    if (focusAction) section.querySelector(`[data-walk-bonus-action="${focusAction}"]`)?.focus({preventScroll:true});
    if (!state.deadline || state.claimed || state.expired || state.deadline <= clock()) { stop(); return; }
    if (!interval) interval = setInterval(() => {
      const timer = app.querySelector('[data-walk-bonus-clock]');
      if (!timer) { stop(); return; }
      const current = getState();
      if (current.claimed || current.expired || !current.deadline || current.deadline <= clock()) { refresh(current, fullscreen?'exit':undefined); return; }
      updateClock(stageFor(),current.deadline);
    }, 100);
  };
  const enter=async state=>{
    const next=state.deadline>clock()?state:(await start())||getState();
    if(stageFor()?.getClientRects().length&&next.deadline>clock())fullscreen=!document.hidden;
    refresh(next,'enter');
  };
  return {
    async launch() {
      const state=getState();
      if(busy||document.hidden||!stageFor()?.getClientRects().length||!state.unlocked||state.claimed||state.deadline>clock())return;
      busy=true;
      try{await enter(state);}catch{refresh(getState());}finally{busy=false;}
    },
    sync() { refresh(getState()); },
    destroy: stop,
    announce() {
      const stage = app.querySelector('.findr-walk-bonus--unlocked');
      if (!stage) return;
      stage.classList.remove('findr-walk-bonus--entrance');
      stage.classList.add('findr-walk-bonus--entrance');
    },
    handle(event) {
      const button = event.target?.closest?.('[data-walk-bonus-action]');
      if (!button || !app.contains(button)) return false;
      const action = button.dataset.walkBonusAction;
      event.preventDefault();
      if (action==='exit') { leave(); return true; }
      if (busy) return true;
      busy = true;
      void (async () => {
      const status = app.querySelector('[data-walk-bonus-status]');
      try {
        if (status) status.textContent = '';
        const state = getState();
        if (state.claimed || !state.unlocked) { refresh(state); return true; }
        const live = !state.expired && state.deadline > clock();
        if (action === 'start') { await enter(state); return true; }
        if (!live) { refresh(state); return true; }
        if (action==='expand') { fullscreen=true; refresh(state,'enter'); return true; }
        if (state.deadline !== attempt) { attempt = state.deadline; panel = initialPanel(); }
        panel = advanceWalkPanel(panel.screen,panel.cursor,action,state.scenario);
        if (!panel.success) { refresh(state,action); if (panel.incorrect && status) status.textContent = 'Not quite. Check the panel readout and try again.'; return true; }
        const fresh = getState();
        const next = fresh.deadline === attempt && fresh.deadline > clock() && fresh.scenario === state.scenario ? (await claim(state.scenario)) || getState() : fresh;
        refresh(next,fullscreen?'exit':undefined);
        if (next.claimed) {
          onRankChange();
          const liveStatus = app.querySelector('[data-walk-bonus-status]');
          if (liveStatus) liveStatus.textContent = 'Challenge complete. 10,000 XP awarded.'+(next.levelUp?' Level '+next.levelUp+' reached. Your XP carries over.':'');
        }
      } catch {
        if (status) status.textContent = 'Couldn’t save the challenge. Check your device storage and try again.';
      } finally { busy = false; }
      })();
      return true;
    }
  };
}
