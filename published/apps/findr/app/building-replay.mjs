// A one-way link from a fictional practice alarm. Never forward a site,
// device label, address, user record, code, timer, lesson or control action.
export function hasPracticeAlarm(panel, state) {
  if (!state || typeof panel !== 'string') return false;
  switch (panel) {
    case 'xfp':
      return state.fireLatched === true && state.mode !== 'lamps' && !state.testPulse;
    case 'gent-nano':
    case 'gent-vigilon':
      return !state.displayTestRemainingMs && !state.delayRemainingMs && !state.verifyRemainingMs &&
        Array.isArray(state.fireEvents) && state.fireEvents.some(event => event?.test === false);
    case 'gent-vigilon-plus':
      return state.scenario === 'fire' && state.screen !== 'display-test';
    case 'twinflex':
      return Array.isArray(state.latched) && state.latched.some((value,i) =>
        value === true && !state.testZones?.[i] && !state.zoneDisabled?.[i]);
    case 'minerva':
      return state.fire === true && !state.testActive && !state.delay &&
        Array.isArray(state.devices) && state.devices.some(device => device?.input === 'Active' &&
          !state.walk?.selected?.includes(device.id));
    default:
      return false;
  }
}

export function buildingReplay(panel, state) {
  if (!hasPracticeAlarm(panel, state)) return '';
  const origin = globalThis.location?.pathname?.startsWith('/apps/findr/') ? '' : 'https://william2535.github.io';
  return `<aside data-building-replay style="margin:10px 0;padding:12px;border-radius:13px;background:#0c1718;border:1px solid #285354;color:#daf5ef;line-height:1.4">
    <a href="${origin}/apps/zone-sketch/#findr-fire=${panel}" target="_blank" rel="noopener noreferrer"
       style="display:flex;align-items:center;min-height:44px;gap:8px;color:#87f4d3;font-weight:700;text-decoration:underline">Replay in Zone Sketch ↗</a>
    <small>Opens a fictional building exercise in a new tab. Only the alarm and panel type are shared.</small>
  </aside>`;
}
