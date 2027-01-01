import {families} from './lab-families.mjs';
const count=type=>families.filter(f=>f.type===type).length;
export const panelChooser=`<nav class="lchoose" aria-label="Choose a panel">
 <a class="lchange" href="#wiring-lab/panels">
 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>
 <span>Choose a panel</span><b>${families.length}</b></a>
 <a href="#wiring-lab/panels/fire">Fire <b>${count('fire')}</b></a>
 <a href="#wiring-lab/panels/intruder">Intruder <b>${count('security')}</b></a>
</nav>`;

// Link straight to the directory while naming the model on the drawing.
export function diagramHeader(title){
 return `<a class="ldiagram-panel" href="#wiring-lab/panels">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>
  <span>${title}</span><b>3D diagram</b></a>`;
}
