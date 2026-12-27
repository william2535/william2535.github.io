// Build one verified lesson pack from selected byte ranges of the full course.
// Range indexes are bound to the published full recording; no second copy
// of the MP3 data has to be hosted.
const en=new TextEncoder();
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
const fail=()=>Error('The lesson recording is incomplete. Reconnect and try again.');
// Work in half-open intervals over the original recording. Only the transport
// uses part-local offsets. Cache keys, clip offsets and hashes stay unchanged.
export function* recordingParts(baseURL,course,{bytes,sha,partSize},start=0,end=bytes){
 const size=partSize===undefined?bytes:partSize;
 if(!Number.isSafeInteger(bytes)||bytes<1||!Number.isSafeInteger(size)||size<1||
    !Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=end||end>bytes)throw fail();
 while(start<end){
  const n=Math.floor(start/size),base=n*size,length=Math.min(size,bytes-base);
  const suffix=partSize===undefined?'':'.part'+(n+1);
  const url=new URL(course+suffix+'.bin?v='+sha.slice(0,16),baseURL);
  const next=Math.min(end,base+length);
  yield {url,start:start-base,end:next-base,length};
  start=next;
 }
}
export function makeLessonFetcher(catalog,baseURL,request=fetch){
 const units=new Map(Object.entries(catalog).flatMap(([course,entry])=>Object.entries(entry.units).map(([unit,lesson])=>[lesson.id,{course,entry,unit,lesson}])));
 const send=(url,signal,headers={})=>request(url,{signal,headers,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
 return async function fetchLesson(id,{signal,receive,watch}){
  const item=units.get(id);if(!item)throw fail();
  const {course,entry,unit,lesson}=item;
  const raw=await send(new URL('../lesson-index/'+course+'.json?v='+entry.sha.slice(0,16),baseURL),signal);
  if(!raw.ok)throw fail();const bytes=new Uint8Array(await raw.arrayBuffer());
  if(bytes.length!==entry.bytes||await digest(bytes)!==entry.sha)throw fail();
  watch();const data=JSON.parse(new TextDecoder().decode(bytes)),u=data.units[unit];
  if(data.course!==course||data.sourceSha!==entry.sourceSha||u?.id!==id||u.sha!==lesson.sha||u.bytes!==lesson.bytes)throw fail();
  const keys=u.keys,used=[...new Set(keys.flatMap(k=>data.index[k]))].sort((a,b)=>a-b);
  const map=new Map(used.map((v,i)=>[v,i])),index=Object.fromEntries(keys.map(k=>[k,data.index[k].map(i=>map.get(i))]));
  const offsets=[0];for(const i of used)offsets.push(offsets.at(-1)+data.clips[i].bytes);
  const h=en.encode(JSON.stringify({id,index,offsets})),prefix=new Uint8Array(4+h.length);
  new DataView(prefix.buffer).setUint32(0,h.length,true);prefix.set(h,4);
  if(prefix.length+offsets.at(-1)!==lesson.bytes)throw fail();
  receive(prefix);
  // Combine adjacent desired clips; allow a small gap to avoid a request per
  // short phrase. Each selected clip is checked individually before caching.
  const ranges=[];
  for(const i of used){
   const c=data.clips[i],last=ranges.at(-1);
   if(!Number.isSafeInteger(c.at)||!Number.isSafeInteger(c.bytes)||c.bytes<1||c.at<0||c.at+c.bytes>data.sourceBytes)throw fail();
   if(last&&c.at-last.end<=8192&&c.at+c.bytes-last.start<=512000){last.end=c.at+c.bytes;last.ids.push(i);}
   else ranges.push({start:c.at,end:c.at+c.bytes,ids:[i]});
  }
  const source={bytes:data.sourceBytes,sha:data.sourceSha,partSize:entry.partSize};
  for(let at=0;at<ranges.length;at+=4){
   const batch=await Promise.all(ranges.slice(at,at+4).map(async r=>{
    const buf=new Uint8Array(r.end-r.start);let offset=0;
    for(const part of recordingParts(baseURL,course,source,r.start,r.end)){
     watch();
     const interval=part.start+'-'+(part.end-1);
     const response=await send(part.url,signal,{Range:'bytes='+interval});
     if(response.status!==206||response.headers.get('Content-Range')!=='bytes '+interval+'/'+part.length)throw Error('This connection does not support lesson-only downloads. Try another connection or save the full course.');
     const piece=new Uint8Array(await response.arrayBuffer());
     if(piece.length!==part.end-part.start)throw fail();
     buf.set(piece,offset);offset+=piece.length;
    }
    if(offset!==buf.length)throw fail();
    const clips=[];for(const i of r.ids){const c=data.clips[i],b=buf.slice(c.at-r.start,c.at-r.start+c.bytes);if(await digest(b)!==c.sha)throw fail();clips.push(b);}
    return clips;
   }));
   for(const chunks of batch)for(const b of chunks){watch();receive(b);}
  }
 };
}
