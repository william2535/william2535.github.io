// Compact teaching view of the same Plus engine. All button IDs are passed to
// trainer.press or plusShortcut by the player. No separate display or persistence.
import {trainer,renderPlusFascia,plusKeyEnabled,plusAccess} from './test-builds/gent-vigilon-plus.mjs?findr_release=0.47.58';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const roleName = id => id==='al2'?'Customer':'Engineer';
const shortcuts = [
  ['active','Active events'], ['history','Historic events'], ['device','Device label'],
  ['zone','Zone label'], ['map','Loop map'], ['clock','Set clock'], ['edit','Modify labels'],
  ['zone-test','Zone test','engineer'], ['loop','Loop','engineer'], ['control','Control','approved']
];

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
  const roles = ['Closed','Customer','Engineer'].map((name, i) => {
    const role = 'al'+(i+1), label = 'L'+(i+1)+' · '+name;
    const id='practice-role:'+role;
    return key(id, label, 'Practice level '+(i+1)+' '+name, panel.role===role||!plusKeyEnabled(panel,id,v), panel.role===role);
  }).join('');
  const face=renderPlusFascia(panel,{single:true,key:(id,text,label=text)=>{
    const soft=/^f[1-4]$/.test(id)?v.softKeys[Number(id.slice(1))-1]:null;
    if(panel.entry?.locked&&panel.accessTarget&&guided===id){
      const prefix=roleName(panel.accessTarget)+' · ';
      label=prefix+(id.startsWith('digit-')?'Digit '+(panel.entry.digits.length+1)+' of 4 · '+text:label);
    }
    return key(id,text,soft?id.toUpperCase()+' '+soft:label,!plusKeyEnabled(panel,id,v));
  }});
  if(panel.entry?.locked){
    const guide=!independent&&!watch;
    const codes=plusAccess.choices.map(r=>`<span${!independent&&r.id===panel.accessTarget?' aria-current="true"':''}>${roleName(r.id)} <kbd>${esc(r.code)}</kbd></span>`).join('');
    return `<div class="vap-panel" data-watch="${!!watch}" data-guided="${guide}">
      ${face}
      <div class="vap-access"${guide&&!highlight?' data-teach-target="true"':''}>
        <strong>FINDR practice codes</strong>${codes}
        <small role="status">${esc(panel.entry.notice||'Use fictional codes only. Del corrects a digit. Menu cancels.')}</small>
      </div>
    </div>`;
  }
  const links = open && !edit && !v.displayTest && panel.screen !== 'clock'
    ? `<details class="vap-shortcuts" ${guided&&guided.startsWith('shortcut:')?'open':''}>
       <summary>FINDR practice shortcuts</summary><div class="vap-actions">${shortcuts.filter(([, , gate]) => !gate || (panel.role === 'al3' && (gate !== 'approved' || panel.approved))).map(([id,text])=>key('shortcut:'+id,text)).join('')}</div></details>` : '';
  const helper=edit?`<div class="vap-actions">${key('label-clear','Clear fictional label')}</div>`:'';
  return `<div class="vap-panel" data-watch="${!!watch}" data-guided="${!!guided}">
    ${face}
    ${links}${helper}
    ${bench(panel,key,guided)}
    ${!edit ? `<div class="vap-roles" role="group" aria-label="Fictional access level">${roles}</div>` : ''}
  </div>`;
}
