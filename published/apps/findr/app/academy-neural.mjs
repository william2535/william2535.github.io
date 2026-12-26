// An optional download, independent of FINDR's required offline app shell.
// Kokoro 82M v1.0 (Apache-2.0), kokoro-js voices and phonemizer (Apache-2.0),
// ONNX Runtime Web (MIT). Only these pinned files ever go over the network.
const cdn='https://cdn.jsdelivr.net/npm/';
const ort=cdn+'onnxruntime-web@1.20.1/dist/';
const voices=cdn+'kokoro-js@1.2.1/voices/';
const model='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/onnx/model_quantized.onnx';
export const NEURAL_VOICES=[{id:'bf_emma',name:'Emma'},{id:'bm_george',name:'George'}];
const assets={
 runtime:[ort+'ort.wasm.min.js',49026,'e66568724f8848e57cc2a56e4bea3a5b86ce3ff81b2da11eac8ed7ab02b27bd4'],
 module:[ort+'ort-wasm-simd-threaded.mjs',24618,'745eb7c0ce6f18a6aa521971b2877babc7ffb27eecb58ab3bc6e5ef4692672e8'],
 wasm:[ort+'ort-wasm-simd-threaded.wasm',11246032,'207d02be4591c156b0a98f024f3d58005b5b04c92274d759fb390338c63559ea'],
 phones:[cdn+'phonemizer@1.2.1/dist/phonemizer.js',1322380,'193481f474f7c1ea81df3195d18b45df8ef7254dbdccb3f193d60215c4897bec'],
 bf_emma:[voices+'bf_emma.bin',522240,'669fe0647f9dd04fcab92f1439a40eeb4c8b4ab1f82e4996fe3d918ce4a63b73'],
 bm_george:[voices+'bm_george.bin',522240,'c4b235a4c1f2cd3b939fed08b899ce9385638b763f7b73a59616c4fc9bd6c9bc'],
 model:[model,92361116,'fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478']
};
const CACHE='findr-narrator-kokoro-1';
export const NEURAL_BYTES=Object.values(assets).reduce((sum,[,size])=>sum+size,0);
const abort=()=>new DOMException('Narration cancelled','AbortError');
// Two tabs can share one pack. Never cancel another tab's active download.
function exclusive(work,signal){
 const locks=globalThis.navigator?.locks;
 return locks?locks.request(CACHE,signal?{signal}:{},work):work();
}
function check(signal){if(signal?.aborted)throw abort();}
function supported(){
 return !!(globalThis.caches&&globalThis.crypto?.subtle&&globalThis.Worker&&globalThis.WebAssembly&&globalThis.BigInt64Array);
}
async function verify(data,[,size,sha]){
 if(data.byteLength!==size)return false;
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
 return Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')===sha;
}

// Check bytes again in the worker before using any cached code or weights.
export async function readNeuralAsset(name){
 const asset=assets[name],cache=await caches.open(CACHE);
 const data=await (await cache.match(asset[0]))?.arrayBuffer();
 if(data&&await verify(data,asset))return data;
 if(data)await cache.delete(asset[0]);
 throw Error('The voice pack is missing or damaged. Download it again.');
}

async function download(asset,signal,progress){
 const [url,size]=asset,controller=new AbortController();
 let timeout;
 const cancel=()=>controller.abort();
 const reset=()=>{clearTimeout(timeout);timeout=setTimeout(cancel,60000);};
 signal.addEventListener('abort',cancel,{once:true});
 try{
  check(signal);
  reset();
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal});
  if(!response.ok||!response.body)throw Error('Voice download failed.');
  const reader=response.body.getReader(),bytes=new Uint8Array(size);
  let offset=0;
  while(true){
   const {value,done}=await reader.read();
   if(done)break;
   reset();
   if(value.byteLength+offset>size)throw Error('Unexpected voice download.');
   bytes.set(value,offset);offset+=value.byteLength;progress(offset);
  }
  clearTimeout(timeout);
  if(offset!==size||!await verify(bytes,asset))throw Error('The voice download did not pass verification.');
  return bytes;
 }catch(error){
  check(signal);
  if(controller.signal.aborted)throw Error('The voice download stalled. Check your connection and try again.');
  if(error instanceof TypeError)throw Error('Could not reach the voice download. Check your connection and try again.');
  throw error;
 }finally{
  clearTimeout(timeout);cancel();signal.removeEventListener('abort',cancel);
 }
}

async function installPack(progress,signal){
 if(!supported())throw Error('On-device narration needs a newer browser with offline storage.');
 check(signal);
 const cache=await caches.open(CACHE);
 let loaded=0,last=0;
 for(const asset of Object.values(assets)){
  const [url,size]=asset;
  check(signal);
  const bytes=await download(asset,signal,n=>{
   if(n===size||Date.now()-last>100){last=Date.now();progress(loaded+n,NEURAL_BYTES);}
  });
  check(signal);
  await cache.put(url,new Response(bytes));
  loaded+=size;
  check(signal);
 }
}

// The app controls Web Audio playback. This module only prepares local PCM.
// Kill a busy worker on cancellation so an old lesson never delays a new one.
// Keep an idle model warm briefly for the next slide on the same device.
export function createNeuralNarrator(){
 let worker,current,timer,installing,warming;
 async function installed(){
  if(!supported())return false;
  try{
   if(!await caches.has(CACHE))return false;
   const cache=await caches.open(CACHE);
   const keys=new Set((await cache.keys()).map(key=>key.url));
   return Object.values(assets).every(([url])=>keys.has(url));
  }catch{return false;}
 }
 async function install(progress=()=>{},signal){
  check(signal);
  if(installing)throw Error('Voice download already in progress.');
  const controller=new AbortController(),cancel=()=>controller.abort();
  signal?.addEventListener('abort',cancel,{once:true});
  try{
   const promise=exclusive(async()=>{
    const {signal}=controller;
    if(await installed()){check(signal);progress(NEURAL_BYTES,NEURAL_BYTES);return;}
    check(signal);
    try{await installPack(progress,signal);}
    catch(error){
     // A cancellation can arrive while the final cache write is pending.
     try{await caches.delete(CACHE);}catch{}
     throw error;
    }
   },controller.signal);
   installing={promise,cancel};
   await promise;
  }catch(error){
   if(error.name==='QuotaExceededError')throw Error('Free up space on this device, then download the voices again.');
   throw error;
  }finally{
   signal?.removeEventListener('abort',cancel);
   installing=null;
  }
 }
 function dispose(){
  clearTimeout(timer);
  worker?.terminate();
  worker=null;
  warming?.resolve(false);
  warming=null;
 }
 function fail(error){
  dispose();
  current?.reject(error);
  current=null;
 }
 function stop(){if(current)fail(abort());}
 function deadline(){
  clearTimeout(timer);
  timer=setTimeout(()=>fail(Error('Narration is taking too long. Try a device voice.')),90000);
 }
 function idle(){
  clearTimeout(timer);
  timer=setTimeout(dispose,120000);
 }
 function channel(){
  if(worker)return worker;
  const instance=worker=new Worker(new URL('./academy-neural-worker.mjs',import.meta.url),{type:'module'});
  instance.onerror=instance.onmessageerror=()=>{
   if(worker===instance)fail(Error('This device could not start the voice pack. Try a device voice.'));
  };
  instance.onmessage=({data})=>{
   if(worker!==instance)return;
   if(data.error)return fail(Error(data.error));
   if(data.warmed){
    warming?.resolve(true);
    warming=null;
    if(!current)idle();
    return;
   }
   if(!current)return;
   if(data.samples){
    deadline();
    try{current.onChunk(data.samples,24000,data.remaining);}catch(error){fail(error);}
   }else if(data.done){
    idle();
    current.resolve();
    current=null;
   }
  };
  return instance;
 }
 const request=(text,voiceId,speed)=>({text:String(text),voiceId,speed:Math.min(1.5,Math.max(.65,Number(speed)||1))});
 function discardStaleWarmup(job){
  const pending=warming?.job;
  if(pending?.text&&(pending.text!==job.text||pending.voiceId!==job.voiceId||pending.speed!==job.speed))dispose();
 }
 // Optional, silent and bounded. No install, network requests or playback.
 // Never interrupt an active reading to predict a future one.
 async function warm(voiceId,text='',speed=1){
  if(current||!NEURAL_VOICES.some(v=>v.id===voiceId))return false;
  const job=request(text,voiceId,speed);
  discardStaleWarmup(job);
  if(warming)return warming.promise;
  let resolve;
  const promise=new Promise(done=>{resolve=done;});
  warming={promise,resolve,job};
  try{
   deadline();
   channel().postMessage({...job,warm:true});
  }catch(error){fail(error);}
  return promise;
 }
 async function speak(text,voiceId,speed,onChunk){
  stop();
  if(!NEURAL_VOICES.some(v=>v.id===voiceId))throw Error('Choose a voice from the installed pack.');
  if(!String(text||'').trim())return;
  const job=request(text,voiceId,speed);
  discardStaleWarmup(job);
  return new Promise((resolve,reject)=>{
   current={resolve,reject,onChunk};
   try{
    deadline();
    channel().postMessage(job);
   }catch(error){fail(error);}
  });
 }
 function destroy(){installing?.cancel();stop();dispose();}
 async function remove(){
  destroy();
  await installing?.promise.catch(()=>{});
  if(globalThis.caches)await exclusive(()=>caches.delete(CACHE));
 }
 return {installed,install,remove,warm,speak,stop,destroy};
}
