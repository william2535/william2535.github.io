// A failed check is already in the course queue. Track rejected taps separately
// so exploring a keypad can never create a graded attempt or a remedial task.
export const threshold=3;
export const misses=n=>Number.isSafeInteger(n)&&n>0?Math.min(threshold,n):0;
export function setbacks(attempt){
 return misses(misses(attempt?.rejectedKeys)+(attempt?.attempts||[]).filter(a=>a.correct===false).length);
}
export function canAsk(task,attempt){
 return !!attempt&&!attempt.passed&&(task.kind!=='practical'||setbacks(attempt)>=threshold);
}
export function hintDock(button){
 return `<div class="aj-dock" role="group" aria-label="Optional practical help">${button}</div>`;
}
export const encouragement=n=>n>=threshold?'A hint is available if you want one.':n===2?'Try one more time. Then you can ask for a hint.':'Keep going. After three missed checks you can ask for a hint.';
