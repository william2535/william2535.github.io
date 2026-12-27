// Offsets are into the original, displayed speech string, never a string of
// expanded acronyms. A repeated word is a different point on the timeline.
import {passageKey} from './academy-recordings.mjs';
import catalog from './academy-recording-catalog.mjs';

export function decodeTimes(encoded){
 const raw=atob(encoded);
 const times=[];
 let sum=0,n=0,shift=0;
 for(let i=0;i<raw.length;i++){
  const c=raw.charCodeAt(i);
  n+=(c&127)<<shift;
  if(c&128){
   shift+=7;
   if(shift>21)throw Error('Invalid tutor clock');
  }else{
   sum+=n;times.push(sum);n=0;shift=0;
  }
 }
 if(shift||!sum)throw Error('Incomplete tutor clock');
 return times;
}
export function recordedClock(text,encoded){
 const offsets=Array.from(text.matchAll(/\S+/gu),m=>m.index+m[0].length-1);
 const times=decodeTimes(encoded);
 const total=times.pop();
 if(!offsets.length||times.length!==offsets.length)throw Error('Wrong tutor passage');
 return (position,duration)=>{
  if(position>=duration)return text.length;
  const now=position*total/duration;
  let lo=0,hi=times.length;
  while(lo<hi){
   const mid=(lo+hi)>>1;
   if(times[mid]<=now)lo=mid+1;else hi=mid;
  }
  return lo?offsets[lo-1]:0;
 };
}
export async function loadClock(id,text){
 const course=id.split('--')[0];
 if(!Object.hasOwn(catalog,course))return null;
 try{
  const [key,{default:rows}]=await Promise.all([passageKey(text),import('./academy-times/'+course+'.mjs')]);
  const row=rows[key.slice(0,16)];
  if(row)return recordedClock(text,row);
 }catch{
  // An old shell or an interrupted upgrade should never silence playback.
 }
 return null;
}
// For local synthesis, use boundary events where the device supplies them.
// The offline neural engine gives us an individual start and end for each
// generated phrase. Estimate within that phrase only, freezing over gaps.
export function syntheticClock(raw,expand){
 const tokens=Array.from(raw.matchAll(/\S+/gu));
 let pos=0;
 const spans=tokens.map(m=>{
  const start=pos;
  pos+=expand(m[0]).length+1;
  return [start,m.index+m[0].length-1];
 });
 const length=expand(raw).length;
 return index=>{
  if(index>=length)return raw.length;
  const at=index*Math.max(1,pos-1)/Math.max(1,length);
  let i=spans.length-1;
  while(i>0&&spans[i][0]>at+.5)i--;
  return spans[i]?.[1]??0;
 };
}
