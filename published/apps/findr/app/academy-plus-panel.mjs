// Compact teaching view of the same Plus engine. All button IDs are passed to
// trainer.press or plusShortcut by the player. No separate display or persistence.
import {trainer} from './test-builds/gent-vigilon-plus.mjs?findr_release=0.47.45';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const numeric = new Set([
  'history-entry','history-node','active-card','active-node','device-entry','device-loop',
  'zone-entry','io-line','io-device','io-loop','loop-map','edit-device','edit-device-loop',
  'edit-io-line','edit-io-device','edit-io-loop','edit-zone','test-zone','sector-entry',
  'sector-loop','loop-stop','loop-allocate'
]);
const shortcuts = [
  ['active','Active events'], ['history','Historic events'], ['device','Device label'],
  ['zone','Zone label'], ['map','Loop map'], ['clock','Set clock'], ['edit','Modify labels'],
  ['zone-test','Zone test','engineer'], ['loop','Loop','engineer'], ['control','Control','approved']
];

function indicators(v) {
  const zones = Array.from({length:32}, (_, i) => {
    const n = i+1;
    return `<span data-zone="${n}" data-lit="${v.fireZones.includes(n)}">${n}</span>`;
  }).join('');
  const lamps = v.indicators.map(({label, active, color}) =>
    `<span class="vap-lamp" data-colour="${esc(color)}" data-lit="${active}"
        aria-label="${esc(label)} ${active ? 'on' : 'off'}"><i></i>${esc(label)}</span>`
  ).join('');
  return `<div class="vap-zones" role="img" aria-label="Zones lit · ${esc(v.fireZones.join(', ') || 'none')}">${zones}</div>
    <div class="vap-indicators">${lamps}</div>`;
}

function lcd(v, open) {
  const screen = v.displayTest ? '' : `<b>${esc(v.title)}</b>` +
    v.lines.map(line => `<div>${esc(line)}</div>`).join('');
  const labels = open && !v.displayTest && v.softKeys.length
    ? `<div class="vap-labels">${[0,1,2,3].map(i => `<span>${esc(v.softKeys[i])}</span>`).join('')}</div>` : '';
  return `<div class="vap-lcd" role="status" aria-atomic="true" ${v.displayTest?'aria-label="Display test · blank screen"':''}>
      <div class="vap-readout">${screen}</div>${labels}</div>`;
}

function keyboard(key, text) {
  const numbers = Array.from('1234567890', c => key('digit-'+c, c)).join('');
  const letters = text ? Array.from('QWERTYUIOPASDFGHJKL+ZXCVBNM.:', c => key('letter:'+c, c)).join('') +
    key('delete','Del','Delete character') : '';
  return `<div class="vap-keys ${text ? 'vap-text' : 'vap-digits'}">${numbers}${letters}
      ${text ? '' : key('delete','Del','Delete digit')}</div>` +
    (text ? `<div class="vap-edit">${key('label-clear','Clear','Clear label')}${key('label-left','←','Move cursor left')}
      ${key('letter: ','Space')}${key('label-right','→','Move cursor right')}${key('enter','Enter','Physical Enter')}</div>` : '');
}

function bench(s, key, guided) {
  const service = s.scenario === 'service';
  const engineer = s.role === 'al3';
  const rows = [], actions = [];
  if (s.onTest.length) {
    rows.push('On test · '+s.onTest.join(', '), 'Tested · '+(s.tested.join(', ') || 'none'));
    if (engineer) for (const z of s.onTest) {
      if (!s.tested.includes(z)) actions.push(key('demo-strike:'+z, 'Trigger zone '+z));
    }
  }
  if (service) {
    rows.push('Master · '+(s.masterOff ? 'isolated' : 'normal'),
      'Sectors · '+(s.sectorOff.join(', ') || 'none'), 'Input · '+s.response,
      ...Object.entries(s.loops).map(([n,status]) => 'L'+n+' · '+status),
      s.verified ? 'Verified' : 'Unverified');
    if (engineer && !s.approved) actions.push(key('demo-authorise-service','Acknowledge scope'));
    if (engineer && s.approved) {
      if (s.response === 'active') actions.push(key('demo-clear-input','Clear input'));
      else if (s.masterOff && s.sectorOff.includes('2:5') && s.loops[2] === 'complete')
        actions.push(key('demo-isolation-input','Simulate input'));
      for (const [n,state] of Object.entries(s.loops)) {
        if (state === 'starting') actions.push(key('demo-loop-started:'+n,'Loop '+n+' Started'));
        if (state === 'started') actions.push(key('demo-loop-complete:'+n,'Loop '+n+' Complete'));
      }
      actions.push(key('demo-verify-normal','Verify restoration'));
    }
  } else if (engineer && !s.onTest.length && guided === 'demo-scenario:service') {
    actions.push(key('demo-scenario:service','Service bench'));
  }
  if (!rows.length && !actions.length) return '';
  return `<div class="vap-bench" role="group" aria-label="Fictional site controls">
      <div class="vap-state">${rows.map(row => `<span>${esc(row)}</span>`).join('')}</div>
      <div class="vap-actions">${actions.join('')}</div></div>`;
}

export function renderPanel(panel, {highlight='', watch=false, independent=false}={}) {
  const v = trainer.view(panel);
  const open = panel.role !== 'al1';
  const edit = panel.screen === 'label-edit';
  const guided = !independent && highlight;
  const key = (id, text, label=text, disabled=false, pressed=null) =>
    `<button type="button" data-ak="${esc(id)}" aria-label="${esc(label)}"${guided === id ? ' class="vap-target"' : ''}
      ${watch || disabled ? 'disabled' : ''}${pressed === null ? '' : ' aria-pressed="'+pressed+'"'}>${esc(text)}</button>`;
  const door = key('demo-door',open?'Close door':'Open door');
  const roles = ['Closed','Customer','Engineer'].map((name, i) => {
    const role = 'al'+(i+1), label = 'L'+(i+1)+' · '+name;
    return key('practice-role:'+role, label, 'Practice level '+(i+1)+' '+name, false, panel.role === role);
  }).join('');
  const fire = panel.scenario === 'fire' && panel.screen === 'home';
  const scroll = !open || fire ? `<div class="vap-fire">${key('previous','‹ Previous','Previous fire',!fire)}
    ${key('next','Next ›','Next fire',!fire)}</div>` : '';
  const menu = key('menu','Menu','Menu On/Off');
  const functions = open ? `<div class="vap-functions">${edit ? menu : ''}${(edit?[4]:[1,2,3,4]).map(i => {
    const label = v.softKeys[i-1];
    return key('f'+i,'F'+i,'F'+i+(label?' '+label:''), !label);
  }).join('')}</div>` : '';
  const links = open && !edit && !v.displayTest && panel.screen !== 'clock'
    ? `<details class="vap-shortcuts" ${guided && guided.startsWith('shortcut:')?'open':''}>
        <summary>Shortcuts</summary><div class="vap-actions">${shortcuts
          .filter(([, , gate]) => !gate || (panel.role === 'al3' && (gate !== 'approved' || panel.approved)))
          .map(([id, text]) => key('shortcut:'+id,text)).join('')}</div></details>` : '';
  const nav = open && !edit ? `<div class="vap-nav">${menu}
    ${key('enter','Enter','Physical Enter',!panel.screen.endsWith('-auth'))}${links}</div>` : '';
  return `<div class="vap-panel" data-watch="${!!watch}" data-guided="${!!guided}">
    <div class="vap-cabinet" data-door="${open?'open':'closed'}">
      <div class="vap-brand"><span><b>GENT</b> Vigilon Plus · ${esc(panel.variant)}</span>${door}</div>
      ${indicators(v)}${lcd(v,open)}${functions}${scroll}
      ${open && (numeric.has(panel.screen) || edit) ? keyboard(key,edit) : ''}${nav}
    </div>
    ${bench(panel,key,guided)}
    ${!edit ? `<div class="vap-roles" role="group" aria-label="Fictional access level">${roles}</div>` : ''}
  </div>`;
}
