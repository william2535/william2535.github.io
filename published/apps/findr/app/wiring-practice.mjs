// Two uses of one label on the same bank share a socket. Matching is
// deliberately limited to this particular page and example.
const colours = [
  '#ff6159', '#50c0ff', '#ffd04b', '#47e6a0', '#c195ff', '#ff8cc4',
  '#ff9948', '#60f4ed', '#d4f279', '#aac0ff', '#efece3', '#f77992'
];
export function wireColour(circuit,i) {
  // Use the specific page's lead colours first. For abstract diagrams avoid
  // the default red accent on a negative or neutral first in the drawing.
  const coolFirst=/negative|neutral|supply return|common 0v/i.test(circuit.wires[0][2]);
  const slot=coolFirst && i<2 ? 1-i : i;
  return circuit.wires[i][4] || colours[slot] || `hsl(${(i*137)%360} 85% 68%)`;
}
export const number = i => String(i + 1).padStart(2, '0');

function scramble(items, random) {
  const copy = [...items];
  for (let i=copy.length-1; i>0; i--) {
    const j = Math.floor(random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  if (copy.length>2 && copy.every((item,i)=>item===items[i])) copy.push(copy.shift());
  return copy;
}

export function newRound(circuit, random=Math.random) {
  const banks = [0,1].map(side=>[...new Set(circuit.wires.map(w=>w[side]))]);
  return { circuit, banks, shuffled:[banks[0],scramble(banks[1],random)], linked:[],
    start:null, misses:0, hints:0, hint:null, feedback:'', result:'', focus:-1 };
}

export function available(round,side,name) {
  return round.circuit.wires.some((w,i)=>w[side]===name && !round.linked.includes(i));
}
export function clearStart(round) {
  round.start=null;
  round.result=round.feedback='';
  round.hint=null;
}

// Either end may be selected first. A failed attempt never draws a route,
// consumes a socket or clears previous work.
export function connect(round,side,name) {
  if (!available(round,side,name)) return;
  const start=round.start, {wires}=round.circuit;
  clearStart(round);
  if (!start || start.side===side) {
    if (!start || start.name!==name) round.start={side,name};
    return;
  }
  const i=wires.findIndex((wire,k)=>wire[side]===name &&
    wire[start.side]===start.name && !round.linked.includes(k));
  if (i===-1) {
    round.start=start;
    round.misses++;
    round.result='retry';
    round.feedback=`${start.name} and ${name} don’t match this example. Try another point or use Hint.`;
    return;
  }
  round.linked.push(i);
  round.result='correct';
  round.feedback=`${wires[i][2]} · ${wires[i][3]}`;
}
export function undo(round) {
  clearStart(round);
  round.linked.pop();
}
export function giveHint(round) {
  const start=round.start;
  const i=round.circuit.wires.findIndex((w,j)=>!round.linked.includes(j) &&
    (!start || w[start.side]===start.name));
  if (i<0) return;
  const [a,b,role,why]=round.circuit.wires[i];
  round.hints++;
  round.hint=i;
  round.result='hint';
  round.start=start || {side:0,name:a};
  round.feedback=`${role} · ${a} ↔ ${b}. ${why}`;
}
