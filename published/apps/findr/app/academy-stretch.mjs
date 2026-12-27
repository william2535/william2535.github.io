// Waveform similarity overlap-add (WSOLA) for offline speech. Move the
// *windows* closer together or further apart, keeping the samples inside
// each window at their original rate. No resampling or pitch correction.
function match(signal,ref,span,first,last,step,stride,ideal,radius){
 let power=0;
 for(let i=0;i<span;i+=stride)power+=signal[ref+i]**2;
 if(power<1e-9)return Math.max(first,Math.min(last,ideal));
 let pick=first,best=-Infinity;
 for(let start=first;start<=last;start+=step){
  let dot=0,energy=0;
  for(let i=0;i<span;i+=stride){
   const s=signal[start+i];
   energy+=s*s;dot+=s*signal[ref+i];
  }
  // Normalise by the combined energy to favour a similar amplitude too.
  // On periodic sounds, prefer the nearest well-aligned cycle.
  const skew=(start-ideal)/radius;
  const score=2*dot/(power+energy)-.035*skew*skew;
  if(score>best){pick=start;best=score;}
 }
 return pick;
}

export function stretchVoice(context,buffer,rate){
 if(!Number.isFinite(rate)||rate<=0)throw new RangeError('Invalid tutor speed');
 if(rate===1)return buffer;
 const {length,sampleRate,numberOfChannels}=buffer;
 const frames=Math.max(1,Math.round(length/rate));
 const result=context.createBuffer(numberOfChannels,frames,sampleRate);
 const input=[],output=[];
 for(let c=0;c<numberOfChannels;c++){
  input.push(buffer.getChannelData(c));output.push(result.getChannelData(c));
 }
 const hop=Math.min(Math.round(sampleRate*.012),Math.floor(Math.min(length,frames)/2));
 if(!hop){
  for(let c=0;c<numberOfChannels;c++)output[c].fill(input[c][0]);
  return result;
 }
 // Match a single, strong channel and use exactly the same offsets and
 // crossfades for every channel. Preserve stereo phase and quiet channels.
 let guide=input[0],peak=0;
 for(const channel of input){
  if(numberOfChannels===1)break;
  for(let i=0;i<length;i+=17){
   const level=Math.abs(channel[i]);
   if(level>peak){peak=level;guide=channel;}
  }
 }
 const radius=Math.max(1,Math.round(sampleRate*.008));
 const coarse=Math.max(1,Math.round(sampleRate/3950));
 const fine=Math.max(1,Math.floor(coarse/2));
 const fade=new Float32Array(hop);
 for(let i=0;i<hop;i++)fade[i]=.5-.5*Math.cos(Math.PI*(i+.5)/hop);
 for(let c=0;c<numberOfChannels;c++)output[c].set(input[c].subarray(0,hop));
 let prior=0;
 for(let out=hop;out<frames;out+=hop){
  const left=frames-out;
  const span=Math.min(hop,left),ref=prior+hop;
  const limit=length-Math.min(2*hop,frames-out);
  // Anchor every search to absolute source time. Matching neighbouring
  // windows alone would let the tutor drift away from the narration.
  const ideal=Math.min(limit,Math.round((out+hop)*rate)-hop);
  const first=Math.max(0,ideal-radius);
  const last=Math.min(limit,ideal+radius);
  let start=limit;
  if(left>2*hop){
   const guess=match(guide,ref,span,first,last,coarse,coarse,ideal,radius);
   start=match(guide,ref,span,Math.max(first,guess-coarse),Math.min(last,guess+coarse),1,fine,ideal,radius);
  }
  for(let c=0;c<numberOfChannels;c++){
   const src=input[c],dst=output[c];
   for(let i=0;i<span;i++){
    const before=src[ref+i];
    dst[out+i]=before+(src[start+i]-before)*fade[i];
   }
   // Anchor the final window at the end of the clip, including the release
   // of any final consonant and the silence before the next phrase.
   if(left<=2*hop)dst.set(src.subarray(start+span),out+span);
  }
  if(left<=2*hop)break;
  prior=start;
 }
 return result;
}
