// Each reel reuses these small, self-contained drawings. No fragment IDs, filters or fonts.
const spark = (x,y,s=1) => `<path fill="#fffbd9" transform="translate(${x} ${y}) scale(${s})" d="M0-7 1.5-1.5 6 0 1.5 1.5 0 7-1.5 1.5-6 0-1.5-1.5Z"/>`;
const symbols = {
  detector: `
    <g fill="none" stroke="#55e4ff" stroke-width="2.5">
      <path d="M16 11Q32 1 48 11M21 15Q32 8 43 15"/>
    </g>
    <path fill="#25528b" stroke="#9cecff" stroke-width="2" d="M5 31c0-16 54-16 54 0v8c0 6-7 8-10 10l-4 6c-5 4-21 4-26 0l-4-6C12 48 5 45 5 39Z"/>
    <ellipse cx="32" cy="37" rx="26" ry="12" fill="#467cb1"/>
    <path fill="#a7d4f5" d="M6 31h52v6c-3 14-48 14-52 0Z"/>
    <path fill="#ebfcff" d="M6 31h19v16Q6 45 6 37Z"/>
    <path fill="#356598" d="M43 35h15v2q-2 6-15 9Z"/>
    <ellipse cx="32" cy="31" rx="26" ry="12" fill="#fff"/>
    <ellipse cx="32" cy="31" rx="21" ry="9" fill="#b4e6ff"/>
    <ellipse cx="32" cy="30" rx="18" ry="7.5" fill="#e6faff"/>
    <ellipse cx="32" cy="31" rx="9" ry="4" fill="#779eca"/>
    <ellipse cx="32" cy="30" rx="8" ry="3" fill="#fff"/>
    <path stroke="#14315c" stroke-width="2.6" d="m11 39 1 3m4-1 1 3m4-1 1 3m5-2v3m5-3v3m17-6-1 3m5-5-1 3"/>
    <path fill="#95c5ee" d="M16 48q16 5 32 0l-4 6q-12 6-24 0Z"/>
    <path fill="#f3fcff" d="M16 48q5 2 13 2l1 6-10-2Z"/>
    <circle cx="41" cy="44" r="4.5" fill="#ef1439" stroke="#fff" stroke-width="1.4"/>
    <circle cx="40" cy="43" r="1.6" fill="#fff2d3"/>`,
  bell: `
    <g transform="rotate(-13 32 32)">
      <path stroke="#ffcf89" stroke-width="1.7" fill="#ae1436" d="M21 10h22l4 46H17Z"/>
      <circle cx="32" cy="32" r="22" fill="#a30e35" stroke="#ff7e66" stroke-width="2"/>
      <circle cx="32" cy="30" r="20" fill="#ff343a"/>
      <path fill="#ff6442" d="M15 32A17 17 0 0 1 49 26Q33 21 15 32"/>
      <path fill="#ce1031" d="M18 42q22 9 32-14-1 21-21 21Z"/>
      <path fill="none" stroke="#ffb76a" stroke-width="2" d="M20 42q17 12 28-5"/>
      <path fill="none" stroke="#fff6c8" stroke-width="4.5" d="M18 25q4-10 17-10"/>
      <circle cx="32" cy="32" r="6" fill="#880f2f"/>
      <path fill="#ffcc89" d="m27 31 2-4h6l2 4-2 4h-6Z"/>
      <path stroke="#923427" stroke-width="2" d="m30 32 4-2"/>
    </g>
    <path fill="none" stroke="#ffd276" stroke-width="2.7" d="M5 22q1-6 6-10M11 23l4-6m44 25q-1 6-6 10m0-11-4 6"/>
    ${spark(49,13,.86)}`,
  camera: `
    <path fill="#6547ab" stroke="#b498ff" stroke-width="2.6" d="M16 33h8l-3 8 7 6h6v10H22L10 45Z"/>
    <path fill="none" stroke="#e0ceff" stroke-width="3" d="m14 43 11 8h7"/>
    <rect x="31" y="45" width="8" height="15" rx="2" fill="#9974f3" stroke="#eadbff" stroke-width="2"/>
    <g transform="rotate(24 32 28)">
      <path fill="#462781" stroke="#d3bfff" stroke-width="2" d="M7 16h40v25H11l-5-5Z"/>
      <path fill="#8352ee" d="M8 19h36v17H9Z"/>
      <path stroke="#391d83" stroke-width="2.5" d="M15 25v6m5-6v6m5-6v6"/>
      <ellipse cx="46" cy="28" rx="12" ry="15" fill="#291b51" stroke="#bd9bff" stroke-width="3"/>
      <ellipse cx="46" cy="28" rx="8" ry="11" fill="#160f37" stroke="#8566ff" stroke-width="2"/>
      <ellipse cx="46" cy="28" rx="5" ry="7" fill="#2edcfe"/>
      <ellipse cx="47" cy="29" rx="3.5" ry="5" fill="#274198"/>
      <circle cx="45" cy="25" r="2.6" fill="#fff"/>
      <path fill="#ab89ff" stroke="#e4d6ff" stroke-width="2" d="M3 20v-6l4-4h51l-4 5H41l-6 5Z"/>
      <path fill="#faf6ff" d="M4 16l4-5h47l-17 4Z"/>
    </g>
    ${spark(52,14)}`,
  key: `
    <g transform="rotate(45 32 32)">
      <path fill="#b15700" stroke="#ffd45a" stroke-width="2" fill-rule="evenodd" d="M26 25a15 15 0 1 1 12 0v34l-6 7-6-6v-4h-7v-6h6v-5h-8v-7h9Zm6-22a8 8 0 1 0 0 16 8 8 0 0 0 0-16"/>
      <path fill="#ffd036" d="M27 22h9v35l-5 5-4-4v-5h-7v-3h7v-8h-9v-4h9Z"/>
      <circle cx="32" cy="10" r="11.8" fill="none" stroke="#ffc627" stroke-width="6"/>
      <path stroke="#fff6a9" stroke-width="3" fill="none" d="M19 12A13 13 0 0 1 39-1M29 27v29m-9-17h5"/>
      <path stroke="#e07903" stroke-width="2" d="M34 30v26"/>
    </g>
    ${spark(14,16)}${spark(50,45,1.25)}${spark(40,52,.6)}`,
  panel: `
    <path fill="#0c5b51" stroke="#91ffd4" stroke-width="2" d="M8 11h44l5 6v35l-4 4H12l-5-5Z"/>
    <rect x="6" y="10" width="47" height="42" rx="4" fill="#26b686" stroke="#a0ffe5" stroke-width="2"/>
    <path fill="#59ebb0" d="M7 14q0-3 3-3h39L7 43Z"/>
    <rect x="10" y="15" width="39" height="33" rx="2" fill="#0a3f42"/>
    <rect x="13" y="18" width="33" height="12" rx="1.5" fill="#acff83"/>
    <path stroke="#206e41" stroke-width="2" d="M16 24h4l3-4 3 8 3-6 2 2h11"/>
    <path stroke="#9deadd" stroke-width="2.5" d="M16 34h5m-5 5h5m-5 5h5"/>
    <path stroke="#e4fff9" stroke-width="3" d="M31 35h1m5 0h1m5 0h1m-13 5h1m5 0h1m5 0h1m-13 5h1m5 0h1m5 0h1"/>
    <circle cx="26" cy="34" r="2" fill="#ff5d43"/><circle cx="26" cy="39" r="2" fill="#ffc32e"/><circle cx="26" cy="44" r="2" fill="#43fb81"/>
    ${spark(54,11,.86)}`,
  service: `
    <g transform="rotate(-44 32 32)">
      <path fill="#ff7438" stroke="#ffd08c" stroke-width="2" d="M29 2h6l1 9-1 3v21h-6V14l-1-3Z"/>
      <path fill="#ba3424" stroke="#ffb85f" stroke-width="2" d="M23 32h18v5l-2 3v18l-3 5h-8l-3-5V40l-2-3Z"/>
      <path fill="#ff8f1e" d="M24 33h16v3l-4 3v19l-2 3h-5l-3-4V39l-2-3Z"/>
      <path stroke="#ffe28a" stroke-width="3" d="M29 42v14"/>
      <path stroke="#ffc34d" stroke-width="4" d="M26 33h11"/>
    </g>
    <g transform="rotate(44 32 32)">
      <path fill="#6290b5" stroke="#bff8ff" stroke-width="2" fill-rule="evenodd" d="M26 0v10l6 4 6-4V0q14 11 0 23v27a8 8 0 1 1-12 0V23Q12 11 26 0Zm6 52a3.5 3.5 0 1 0 .01 0Z"/>
      <path fill="#d3edf7" d="M24 4v8l8 5 8-5V4q4 10-7 17v27l-5 2V22Q17 14 24 4Z"/>
      <path stroke="#74acd6" stroke-width="2" d="M31 25v18"/>
      <path fill="none" stroke="#fff" stroke-width="2" d="M22 11q1 6 6 9m0 3v21"/>
    </g>
    ${spark(32,10,.79)}${spark(55,31,.65)}${spark(8,30,.65)}`
};
export function relayIcon(id){
  return `<svg aria-hidden="true" width="50" height="50" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round">${symbols[id] || ''}</svg>`;
}

// Bespoke industrial lettering stays sharp and aligned on devices with different system fonts.
const letters = {
  X:'M0 0H8L11 9L14 0H22L16 15L22 30H14L11 21L8 30H0L6 15Z',
  P:'M0 30V0H16L20 4V16L16 20H7V30ZM7 6V14H13V6Z',
  C:'M0 4L4 0H19V7H7V23H19V30H4L0 26Z',
  D:'M0 0H15L20 5V25L15 30H0ZM7 6V24H11L13 22V8L11 6Z',
  R:'M0 30V0H15L19 4V15L15 19L20 30H12L8 20H7V30ZM7 6V14H12V6Z',
  E:'M0 0H18V6H7V12H16V18H7V24H18V30H0Z',
  L:'M0 0H7V24H17V30H0Z',
  A:'M0 30V6L6 0H19V30H12V21H7V30ZM7 8V15H12V6H9Z',
  Y:'M0 0H7V10L10 14L13 10V0H20V13L13 21V30H6V21L0 13Z',
  W:'M0 0H7V22L10 18V7H16V18L19 22V0H26V30H18L13 25L8 30H0Z',
  O:'M0 4L4 0H16L20 4V26L16 30H4L0 26ZM7 6V24H13V6Z',
  K:'M0 0H7V11H9L14 0H21L15 14L21 30H13L9 18H7V30H0Z',
  S:'M0 4L4 0H19V6H7V11L16 13L19 16V26L15 30H0V24H12V19L3 17L0 14Z'
};
const title = (word,offsets,lit,edge) => {
  const d = [...word].map((c,i)=>`<path transform="translate(${offsets[i]} 0)" d="${letters[c]}"/>`).join('');
  return `<g fill-rule="evenodd"><g transform="translate(0 3)" fill="#7f3b04" stroke="#431f03" stroke-width="1.5">${d}</g><g fill="${edge}">${d}</g><g transform="translate(0 -1)" fill="${lit}">${d}</g></g>`;
};
const contact=`<g fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
  <path stroke="#ab6115" d="M2 17h25l7-7h19M2 45h21l7 7h12"/>
  <path stroke="#ffbb28" d="M3 31h9m22 0h10l5-5m-30 3 13-8"/>
  <g fill="#422606" stroke="#ffce54"><circle cx="15" cy="31" r="3"/><circle cx="32" cy="31" r="3"/></g>
  <path stroke="#fff0a7" d="M15 31h.1m17 0h.1"/>
  <path stroke="#ff9d09" stroke-width="2.6" d="M5 23h2m5 0h2m5 0h2M5 39h2m5 0h2m5 0h2"/>
</g>`;
const marquee=classic=>`<svg aria-hidden="true" viewBox="0 0 340 62" width="100%" style="display:block">
  <path fill="#ffae00" opacity=".075" d="M24 31 70 3H272L316 31 268 59H68Z"/>
  <path fill="#ffb400" d="M70 8 77 5H289L282 8ZM49 56 56 53H267L260 56Z"/>
  <path fill="#fff7cd" d="M98 6H226L185 7H90ZM120 54H256L230 55H110Z"/>
  ${contact}<g transform="translate(340 62) rotate(180)">${contact}</g>
  <g transform="translate(59 15) skewX(-11)">
    ${classic ? '<g transform="scale(1.18 1)">'+title('XP',[0,24],'#fff9db','#ffc043')+title('ARCADE',[54,77,100,122,145,168],'#ffbc16','#f87600')+'</g>' : title('RELAY',[0,22,43,62,84],'#fff9db','#ffc043')+title('WORKS',[112,141,164,186,209],'#ffbc16','#f87600')}
  </g>
  ${spark(78,15,.82)}${spark(265,44,.7)}
</svg>`;
export function relayMarquee(){ return marquee(false); }

export function classicMarquee(){return marquee(true);}
