import {panel, cfpPins} from './lab-cfp.mjs';

// DFU7004010 Rev 1, page 13, figure 11. The drawing puts the screen
// post above the gap between CONN6 and CONN7. Its position and hardware
// dimensions are visual estimates in the trainer's mm frame, not a drill plan.
const post = [58.5, -96, 19.5];

function screenPost(m) {
  const [x, y, top] = post;
  const steel = '#98a2ac', bright = '#d1d7db', shade = '#697783';
  const turn = Math.PI * 2;
  // The cutaway on the same page shows the lower nut, plain washers,
  // spring washer and upper nut. Show empty hardware for identification.
  m.cyl(x, y, 5, 3.75, 1.9, steel, 3.65, 32);
  m.cyl(x, y, 6.9, 1.46, top - 6.9, steel, 1.46, 24);
  for (const z of [7.1, 14.9]) {
    m.lathe(x, y, [
      [1.52,z], [2.98,z], [3.48,z+.31], [3.48,z+1.98],
      [2.98,z+2.3], [1.52,z+2.3], [1.52,z]
    ], bright, 6, Math.PI / 6, Math.PI / 6 + turn);
  }
  for (const z of [6.9, 9.4, 13]) {
    m.ring(x, y, z, 1.5, 3.36, z < 7 ? .2 : .55, steel, 0, turn, 32);
  }
  m.ring(x, y, 13.55, 1.57, 3.22, 1.35, shade, .22, turn, 32);
  for (let z = 10; z < top - .2; z += .52) {
    m.ring(x, y, z, 1.44, 1.56, .17, bright, 0, turn, 24);
  }
}

// CONN6 starts at X=37 in lab-cfp's terminals(). Its four screws use
// exactly the same pitch, row and surface height as the CONN2 zone screws.
const pitch = cfpPins.minus[0] - cfpPins.plus[0];
const [, row, z] = cfpPins.plus;

export default {
  'c-tec-4b1267f3fefc-p13-cfp-standard-detector-and-sounder-terminals': [{
    name: 'CFP Standard · main control PCB',
    width: 380,
    height: 235,
    build(m) {
      panel(m);
      screenPost(m);
    },
    pins: [cfpPins.plus, cfpPins.minus, [37,row,z], [37 + pitch,row,z], post]
  }]
};
