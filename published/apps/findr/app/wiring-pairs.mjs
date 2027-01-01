import {faceSpec} from './wiring-faces.mjs';
// Pixel positions are measured on the archived page identified below. Use
// a separate point for every screw even if its label is repeated on the base.
import {paint as gent} from './wiring-model-gent.mjs';
import {paint as apollo} from './wiring-model-apollo.mjs';
import {paint as net2} from './wiring-model-net2.mjs';

const contact=(name,x,y,dx,dy,group=name)=>({name,x,y,dx,dy,group,z:20});
function gentBase(d){
  return [
    contact('OUT5',893+d,336,43,-13),
    contact('IN4',919+d,403,22,-32),
    contact('C3',972+d,424,25,-27),
    contact('EM2',1061+d,326,-41,0),
    contact('OUT5',893+d,354,0,0),
    contact('C3',990+d,424,0,0),
    contact('EM2',1061+d,343,0,0)
  ];
}
function apolloBase(d){
  return [
    contact('L1',294+d,678,38,-4),
    contact('L1',305+d,704,38,-4),
    contact('L2',410+d,734,-13,-31),
    contact('L2',438+d,714,-13,-31),
    contact('R+',340+d,582,4,34),
    contact('R−',444+d,609,-30,18),
    contact('Earth',374+d,742,0,0)
  ];
}

const leadColours=['#fc3832','#9d5d33','#ff921c','#15c879','#ffda21','#2e94ff','#ae76f7','#393f49'];
const netY=[698,720,742,763,784,805,827,849];
const netLeadPaths=[
  [[404,840],[406,821],[400,782],[402,758],[413,734],[433,713],[459,701]],
  [[419,830],[425,805],[419,764],[426,742],[446,725],[461,720]],
  [[415,843],[431,828],[435,805],[432,766],[446,742],[464,732]],
  [[414,847],[443,823],[453,800],[450,774],[470,757]],
  [[420,851],[447,835],[460,820],[468,799]],
  [[421,856],[451,849],[470,829]],
  [[424,861],[451,865],[467,860],[476,834]],
  [[422,865],[458,882],[474,878],[476,860]]
];
const ids=[
  'gent-0ba4cfc5de7c-p2-squad-base-loop-io',
  'apollo-0f80e75d8a7b-p1-xp95-discovery-base',
  'paxton-191cfc4e7f90-p1-controller'
];
export function pairSpec(entry,examples) {
  if(entry.id===ids[0]) return {
    title:'S-Quad · between two bases',paint:gent, names:['S-Quad base 1','S-Quad base 2'],
    rect:[806,203,636,320],view:[1111,353,546], close:[[977,340,322],[1245,340,322]],
    points:[gentBase(0),gentBase(268)], labels:[[0,1,2,3],[0,1,2,3]],
    wires:[
      {ends:[0,1],name:'Loop line',why:'Takes the outgoing line from the first base to the input on the second.',colour:'#ff5b49',via:[[859,336],[859,221],[1091,221],[1091,404]]},
      {ends:[2,2],name:'Loop common',why:'Continues the common 0 V conductor between the bases.',colour:'#25b7ff',via:[[975,480],[1236,480]]}
    ],
    screen:[[867,495],[878,514],[1096,514],[1108,495],[1143,495],[1156,514],[1372,514],[1384,495]],
    note:'The dashed line on the drawing shows the cable screen. It has no separate screw on the pictured base. This exercise covers the two inter-base conductors only.'
  };
  if(entry.id===ids[1]) return {
    title:'XP95 / Discovery · loop pair',paint:apollo, names:['XP95 base 1','XP95 base 2'],
    rect:[263,539,423,244],view:[478,660,466],close:[[375,658,279],[584,658,279]],
    points:[apolloBase(0),apolloBase(208)],labels:[[1,3,4,5],[0,2,4,5]],
    wires:[
      {ends:[1,0],name:'Loop negative',why:'The line marked − passes between the two L1 positions in this drawing.',colour:'#2ab9ff',via:[[350,678]]},
      {ends:[3,2],name:'Loop positive',why:'The line marked + continues under the bases to the next L2 position.',colour:'#ff5748',via:[[438,766],[618,766]]}
    ],
    note:'First and second bases in the upper figure. The polarity shown follows this particular drawing. The two screws in each L1 or L2 group share a label. The remote indicator is outside this exercise.'
  };
  if(entry.id===ids[2]) {
    const leads=examples[0].wires;
    return {
      title:'Net2 Plus · reader 1',paint:net2, names:['Reader / keypad','Net2 Plus'],
      rect:[185,584,773,551],view:[578,860,836],close:[[367,808,422],[493,777,344]],
      points:[
        leads.map(([label])=>({...contact(label,395,855,0,0),z:8})),
        leads.map((row,i)=>({...contact(row[1],502,netY[i],0,0),z:24}))
      ],
      labels:[[],[]],cable:true,
      wires:leads.map((w,i)=>({ends:[i,i],colour:leadColours[i],name:w[2],why:w[3],via:[...netLeadPaths[i],[484,netY[i]]]})),
      note:'Reader 1 in INS-30080. The left device has a flying lead. Choose a core at the reader, then tap the corresponding screw in the upper reader block. The lock and other ports are outside this exercise.'
    };
  }
  return faceSpec(entry);
}
