// Runs only after explicit installation. No network access is needed in this worker.
import {readNeuralAsset} from './academy-neural.mjs';

// Character IDs for the pinned Kokoro v1 tokenizer. The boundary token is zero.
const vocabulary={"$":0,";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,"\"":11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,"ʣ":18,"ʥ":19,"ʦ":20,"ʨ":21,"ᵝ":22,"ꭧ":23,"A":24,"I":25,"O":31,"Q":33,"S":35,"T":36,"W":39,"Y":41,"ᵊ":42,"a":43,"b":44,"c":45,"d":46,"e":47,"f":48,"h":50,"i":51,"j":52,"k":53,"l":54,"m":55,"n":56,"o":57,"p":58,"q":59,"r":60,"s":61,"t":62,"u":63,"v":64,"w":65,"x":66,"y":67,"z":68,"ɑ":69,"ɐ":70,"ɒ":71,"æ":72,"β":75,"ɔ":76,"ɕ":77,"ç":78,"ɖ":80,"ð":81,"ʤ":82,"ə":83,"ɚ":85,"ɛ":86,"ɜ":87,"ɟ":90,"ɡ":92,"ɥ":99,"ɨ":101,"ɪ":102,"ʝ":103,"ɯ":110,"ɰ":111,"ŋ":112,"ɳ":113,"ɲ":114,"ɴ":115,"ø":116,"ɸ":118,"θ":119,"œ":120,"ɹ":123,"ɾ":125,"ɻ":126,"ʁ":128,"ɽ":129,"ʂ":130,"ʃ":131,"ʈ":132,"ʧ":133,"ʊ":135,"ʋ":136,"ʌ":138,"ɣ":139,"ɤ":140,"χ":142,"ʎ":143,"ʒ":147,"ʔ":148,"ˈ":156,"ˌ":157,"ː":158,"ʰ":162,"ʲ":164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177};
const blobModule=(...parts)=>URL.createObjectURL(new Blob(parts,{type:'text/javascript'}));
let engine;
// Replays and repeated prompts reuse PCM briefly in the worker only.
// No lesson text, answers or speech are persisted.
const recent=new Map();
let held=0;
function remember(key,samples){
 const max=6*1024*1024;
 if(samples.byteLength>max)return;
 while(held+samples.byteLength>max){
  const oldest=recent.keys().next().value;
  held-=recent.get(oldest).byteLength;
  recent.delete(oldest);
 }
 recent.set(key,samples.slice());
 held+=samples.byteLength;
}
async function start(){
 const [runtime,module,phones]=await Promise.all(['runtime','module','phones'].map(readNeuralAsset));
 const runtimeUrl=blobModule(runtime,'\nexport default ort;'),moduleUrl=blobModule(module),phonesUrl=blobModule(phones);
 // Provide both paths. Emscripten cannot resolve a relative .wasm against a blob URL.
 const wasmUrl=URL.createObjectURL(new Blob([await readNeuralAsset('wasm')],{type:'application/wasm'}));
 try{
  const {default:ort}=await import(runtimeUrl);
  const {phonemize}=await import(phonesUrl);
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths={mjs:moduleUrl,wasm:wasmUrl};
  const session=await ort.InferenceSession.create(await readNeuralAsset('model'),{executionProviders:['wasm']});
  return {ort,session,phonemize,voices:{}};
 }finally{
  for(const url of [runtimeUrl,moduleUrl,phonesUrl,wasmUrl])URL.revokeObjectURL(url);
 }
}

// Retain punctuation as prosody and give the model short phrases to keep
// memory bounded and the first sentence audible while later ones are prepared.
function parts(text){
 const plain=text.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim();
 const groups=[];
 for(let sentence of plain.split(/(?<=[.?!])\s+/)){
  while(sentence.length>128){
   const first=sentence.slice(0,128);
   let cut=Math.max(first.lastIndexOf(', '),first.lastIndexOf('; '))+1;
   if(cut<60)cut=first.lastIndexOf(' ');
   if(cut<1)cut=128;
   groups.push(sentence.slice(0,cut).trim());
   sentence=sentence.slice(cut).trim();
  }
  if(sentence)groups.push(sentence);
 }
 return groups;
}

async function idsFor(phrase,phonemize){
 let ipa='';
 for(const piece of phrase.split(/(\s*[,;.!?:"()—…]+\s*)/)){
  if(!piece)continue;
  ipa+=/^[\s,;.!?:"()—…]+$/.test(piece)?piece:(await phonemize(piece,'en')).join(' ');
 }
 ipa=ipa.replaceAll('ʲ','j').replaceAll('r','ɹ').replaceAll('x','k').replaceAll('ɬ','l').trim();
 return Array.from(ipa,c=>vocabulary[c]).filter(n=>n>0);
}

async function render(text,voiceId,speed){
 engine??=await start();
 const {ort,session,voices,phonemize}=engine;
 voices[voiceId]??=new Float32Array(await readNeuralAsset(voiceId));
 let sent=false;
 for(const phrase of parts(text)){
  const tokens=await idsFor(phrase,phonemize);
  // Long numbers and punctuation can expand well past their character count.
  while(tokens.length){
   const split=tokens.length>220?tokens.lastIndexOf(vocabulary[' '],220):-1;
   const ids=tokens.splice(0,split>80?split+1:220);
   const key=voiceId+':'+speed+':'+ids.join(',');
   const cached=recent.get(key);
   if(cached){
    self.postMessage({samples:cached});
    sent=true;
    continue;
   }
   const style=voices[voiceId].subarray(256*ids.length,256*(ids.length+1));
   const inputs={
    input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...ids,0],BigInt),[1,ids.length+2]),
    style:new ort.Tensor('float32',style,[1,256]),
    speed:new ort.Tensor('float32',Float32Array.of(speed),[1])
   };
   const {waveform}=await session.run(inputs);
   const samples=waveform.data;
   if(!samples?.length||!samples.every(Number.isFinite))throw Error('No speech returned');
   remember(key,samples);
   self.postMessage({samples},[samples.buffer]);
   sent=true;
  }
 }
 if(!sent)throw Error('Nothing to read');
 self.postMessage({done:true});
}

self.onmessage=async({data})=>{
 try{await render(data.text,data.voiceId,data.speed);}
 catch(error){
  self.postMessage({error:error.message?.startsWith('The voice pack')?error.message:
   'Could not read this lesson with the voice pack. Try a device voice.'});
 }
};
