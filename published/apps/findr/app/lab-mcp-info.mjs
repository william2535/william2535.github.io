// Examples for the simplified practice circuit. The identification on
// the device determines which key works, independently of the panel name.
export const keys=[
 {id:'zone',name:'KAC',model:'MCP1A',key:'SC070',motion:'Insert underneath, pull down, then reseat the lower section.',
  product:'https://buildings.honeywell.com/content/dam/hbtbt/en/documents/downloads/DS-CP-001_07-MCP1-Resistor-Clean-Contact-Model.pdf',
  guide:'https://files.ekmcdn.com/b57312/resources/other/kac-red-installation-guide.pdf'},
 {id:'apollo',name:'Apollo',model:'SA5900',key:'44251-176APO',motion:'Turn the key clockwise in the front of the call point.',
  product:'https://apollo-fire.co.uk/products/discovery/accessories/44251-176apo-manual-call-point-reset-key-pack-of-10/',
  guide:'https://apollo-fire.co.uk/wp-content/uploads/2025/10/F0000082_0001.pdf'},
 {id:'gent',name:'Gent',model:'S4-34805',key:'S4-34899',motion:'Slide up the shutter, turn the key clockwise, then turn it back.',
  product:'https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/manuals-and-guides/installation-guides/gent-112425/hon-ba-fire-4188-855.pdf?download=false',
  guide:'https://gentexpert.co.uk/downloads/Addressable/Nano/v2/4188-948_V2_nano%20installation.pdf'}
];
export const matchingKey=kit=>keys[kit.gent?2:kit.loop?1:0];
export const keyName=kit=>matchingKey(kit).name+' key';
export const mcpName=kit=>matchingKey(kit).name+' '+matchingKey(kit).model;
export function mcpSource(kit){
 const {key,product,guide,motion}=matchingKey(kit);
 return `<p>${key} · ${motion}</p>
 <a target="_blank" rel="noopener" href="${product}">Device reference ↗</a>
 <a target="_blank" rel="noopener" href="${guide}">Reset reference ↗</a>`;
}
