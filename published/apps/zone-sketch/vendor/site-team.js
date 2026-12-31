// Shared by Jobs and Zone Sketch. No account, address book or network access.
(function(){
'use strict';
const validRef=s=>typeof s==='string'&&s.length>0&&s.length<=200&&s.trim()===s&&!/[\x00-\x1f\x7f]/.test(s);
const validActor=s=>typeof s==='string'&&/^[a-z0-9_-]{4,160}$/i.test(s);
function validEmail(value){
 if(typeof value!=='string'||!value||value.length>254)return false;
 const [name,...domain]=value.split('@');
 return !!name&&name.length<=64&&!/^\.|\.\.|\.$/.test(name)&&/^[a-z0-9_+'~.-]+$/i.test(name)&&
  domain.length===1&&domain[0].includes('.')&&domain[0].split('.').every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s));
}
function clean(row){
 if(!validActor(row?.actor)||!validRef(row.ref)||!Number.isSafeInteger(row.revision)||row.revision<0||row.revision>2147483647)
  throw Error('Invalid assignee record. Check the shared copy.');
 const {actor,ref,revision}=row;
 const email=row.email||'';
 if(email&&!validEmail(email))throw Error('Check the work email address.');
 return {actor,ref,revision,email,...(row.redacted?{redacted:true}:{})};
}
const compare=(a,b)=>a>b?1:a<b?-1:0;
const normal=s=>s.trim().toUpperCase();
const placeholder=s=>s.startsWith('desk-');
function merge(...sets){
 const rows=new Map();
 for(const set of sets){
  if(set==null)continue;
  if(!Array.isArray(set)||set.length>512)throw Error('Check the assignee list.');
  for(const value of set){
   const b=clean(value),a=rows.get(b.actor);
   // Files with names only cannot overwrite an opted-in address or resurrect
   // an address that its owner has removed. Stable ordering avoids echo loops.
   if(!a||b.revision>a.revision||b.revision===a.revision&&
     (a.redacted&&!b.redacted||!!a.redacted===!!b.redacted&&compare(JSON.stringify(b),JSON.stringify(a))>0))
    rows.set(b.actor,b);
  }
 }
 const all=[...rows.values()],known=new Set(all.filter(r=>!placeholder(r.actor)).map(r=>normal(r.ref)));
 const out=all.filter(r=>!placeholder(r.actor)||!known.has(normal(r.ref))).sort((a,b)=>compare(a.actor,b.actor));
 if(out.length>512)throw Error('Too many assignees for a single project.');
 return out;
}
function seed(refs){
 return merge(refs.filter(r=>typeof r==='string'&&validRef(r.trim())).map(value=>{
  const ref=value.trim(),text=normal(ref);
  let h=2166136261,k=5381;
  for(let i=0;i<text.length;i++){h=Math.imul(h^text.charCodeAt(i),16777619);k=Math.imul(k,33)^text.charCodeAt(i)}
  return {actor:'desk-'+(h>>>0).toString(36)+'-'+(k>>>0).toString(36),ref,revision:0,email:''};
 }));
}
function self(rows,actor,ref,email){
 const roster=merge(rows),prior=roster.find(r=>r.actor===actor);
 if(email===undefined)email=prior?.ref===ref?prior.email:'';
 if(prior&&prior.ref===ref&&prior.email===email&&!prior.redacted)return roster;
 return merge(roster,[{actor,ref,email,revision:(prior?.revision||0)+1}]);
}
function references(rows){
 return merge(rows).map(({actor,ref,revision})=>({actor,ref,revision,email:'',redacted:true}));
}
function recipients(rows,actor){
 const all=merge(rows),own=all.find(r=>r.actor===actor),sent=new Set([own?.email.toLowerCase()]);
 const addresses=[],missing=[];
 for(const row of all){
  if(row.actor===actor||own&&normal(row.ref)===normal(own.ref))continue;
  if(!row.email){missing.push(row.ref);continue}
  const key=row.email.toLowerCase();
  if(!sent.has(key)){addresses.push(row.email);sent.add(key)}
 }
 return {addresses,missing};
}
function mailto(addresses,subject,body){
 if(!addresses.length||!addresses.every(validEmail))throw Error('Add a work email first.');
 const names=addresses.map(a=>encodeURIComponent(a).replace('%40','@')).join(',');
 const line=String(subject).replace(/[\x00-\x1f\x7f]/g,' ').slice(0,160);
 return 'mailto:'+(addresses.length===1?names+'?':'?bcc='+names+'&')+'subject='+encodeURIComponent(line)+'&body='+encodeURIComponent(String(body).replace(/\r?\n/g,'\r\n'));
}
// Passcodes are scoped to one export. The binary header, product and file
// version are authenticated. Jobs and Zone files are deliberately distinct.
const maxBytes=64*1024*1024;
function header(kind){
 if(!['jobs','zone'].includes(kind))throw Error('Unrecognised app.');
 return new TextEncoder().encode('WorkTogether/1/'+kind+'\n');
}
async function key(passcode,salt){
 if(!globalThis.crypto?.subtle)throw Error('Open the secure version of the app to use passcodes.');
 if(typeof passcode!=='string'||passcode.trim().length<10||passcode.length>160)throw Error('Use a separate passcode of at least 10 characters.');
 const bytes=new TextEncoder().encode(passcode.normalize('NFC'));
 try{
  const material=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveKey']);
  return await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 }finally{bytes.fill(0)}
}
async function protect(kind,data,passcode){
 const additionalData=header(kind),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const raw=new TextEncoder().encode(JSON.stringify(data));
 try{
  if(raw.length+additionalData.length+44>maxBytes)throw Error('File too large. Connect nearby to share it.');
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData},await key(passcode,salt),raw);
  return new Blob([additionalData,salt,iv,encrypted],{type:'application/octet-stream'});
 }finally{raw.fill(0)}
}
async function unlock(kind,file,passcode){
 const additionalData=header(kind),n=additionalData.length;
 if(!file||file.size>maxBytes||file.size<=n+44)throw Error('Choose a protected file up to 64 MiB.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(!additionalData.every((b,i)=>bytes[i]===b))throw Error('Choose a protected file from this app.');
 const salt=bytes.subarray(n,n+16),iv=bytes.subarray(n+16,n+28),secret=await key(passcode,salt);
 let plain;
 try{
  plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData},secret,bytes.subarray(n+28)));
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));
 }catch{throw Error('Check the passcode and file. Nothing was imported.')}
 finally{plain?.fill(0)}
}
globalThis.SiteTeam=Object.freeze({merge,seed,self,references,recipients,validEmail,mailto,protect,unlock,maxBytes});
})();
