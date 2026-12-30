import {COURSE_MENU_BINDINGS,COURSE_PRIORITY_PRACTICE,PANEL_MENU_DRILLS} from './training-menu-map-data.mjs';
import {menuBreadcrumbs} from './menu-map-engine.mjs';
import {menuMapFamily} from './menu-map-registry.mjs';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const menuMapHref=(profile,node)=>'#menus/'+encodeURIComponent(profile)+(node?'/'+encodeURIComponent(node):'');
export function coursePanelMenu(course){
 const included=course&&Object.hasOwn(COURSE_MENU_BINDINGS,course.id)&&COURSE_MENU_BINDINGS[course.id];
 if(!included||course.authorSupplied||course.trainerId!==included.trainerId)return null;
 const panel=PANEL_MENU_DRILLS[included.trainerId];
 return panel&&menuMapFamily(panel.mapId)?panel:null;
}
export function courseLinksForMap(profile,node=null){
 if(!menuMapFamily(profile))return [];
 return Object.entries(COURSE_MENU_BINDINGS).filter(([,c])=>!c.canonicalId&&PANEL_MENU_DRILLS[c.trainerId]?.mapId===profile&&(!node||PANEL_MENU_DRILLS[c.trainerId].cards.some(d=>d.node===node)))
  .map(([id,c])=>({href:'#training/'+encodeURIComponent(id),label:c.label}));
}
const installedMaps=new Map();
export async function prepareCourseMenuMap(course,fetcher=globalThis.fetch){
 const panel=coursePanelMenu(course);if(!panel||installedMaps.has(panel.mapId))return;
 const response=await fetcher('./data/menu-maps/'+encodeURIComponent(panel.mapId)+'.json');if(!response.ok)return;
 const map=await response.json();if(map.profileId===panel.mapId&&Array.isArray(map.nodes))installedMaps.set(panel.mapId,map);
}
export function renderCourseMenuDrills(course,{open=false}={}){
 const panel=coursePanelMenu(course);
 if(!panel)return '';
 const drill=({node,prompt,answer})=>{const map=installedMaps.get(panel.mapId),entry=map?.nodes.find(n=>n.id===node);const path=entry?menuBreadcrumbs(map,node).map(n=>n.label):[];return `<details class="training-map-recall"><summary>${esc(prompt)}</summary>${path.length?`<ol class="training-inline-path" aria-label="${esc(course.model)} menu path">${path.map(label=>`<li>${esc(label)}</li>`).join('')}</ol>`:''}<p>${esc(answer)}</p></details>`;};
 return `<details class="training-sources training-menu-drills"${open?' open':''}><summary>Optional menu recall</summary><p>Try these without looking, then tap each question to check. Optional; your lesson scores stay the same.</p><div>${panel.cards.map(drill).join('')}</div></details>`;
}
export function renderMapTrainingLinks(profile,node=null){
 const courses=courseLinksForMap(profile,node);
 if(!courses.length)return '';
 return `<details class="menu-gap menu-training-courses"><summary>Training courses · ${courses.length}</summary><ul>${courses.map(c=>`<li><a href="${c.href}${node?'/review':''}">${esc(c.label)} →</a></li>`).join('')}</ul></details>`;
}

export function renderCoursePriorityPractice(course){
 const panel=coursePanelMenu(course);
 if(!panel)return '';
 const p=Object.hasOwn(COURSE_PRIORITY_PRACTICE,course.id)&&COURSE_PRIORITY_PRACTICE[course.id];
 if(!p)return '';
 const actions=(p.steps||[]).filter(([,id])=>course.lessons.some(l=>l.id===id)).map(([label,id])=>`
  <button type="button" class="secondary" data-training-action="find-priority-lesson" data-priority-lesson="${esc(id)}">${esc(label)} ↓</button>`);
 if(!actions.length)return '';
 return `<details class="training-sources training-priority-practice"><summary>Find a practical activity</summary><div class="training-priority-links">${actions.join('')}</div></details>`;
}
