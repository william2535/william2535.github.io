import {practiceAccessChoices} from '../practice-access.mjs';
// Explicit FINDR-only access exercise. The original simulator handles the
// actual menu routes, devices, tests and configuration. No real PINs are
// stored or accepted, and the wrapper is not used by course adapters.
const families={
 'mxpro4':{ok:'enter',back:'esc',up:'up',down:'down',next:'right',previous:'left',digits:true},
 'mxpro5':{ok:'enter',back:'esc',up:'up',down:'down',next:'right',previous:'left',digits:true},
 'morley-dimension-dx':{ok:'enter',back:'back',up:'up',down:'down',next:'right',previous:'left',digits:true},
 'gent-sentri-one':{ok:'menu-select',back:'quit',up:'plus',down:'minus',next:'cycle'},
 'notifier-pearl':{ok:'select',back:'back',up:'up',down:'down',next:'right',previous:'left',digits:true},
 'fike-duonet':{ok:'enter',back:'esc',up:'up',down:'down',next:'right',previous:'left',digits:true}
};
const numberNames=['zero','one','two','three','four','five','six','seven','eight','nine'];
const digit=k=>/^digit-[0-9]$/.test(k)?k.at(-1):numberNames.includes(k)?String(numberNames.indexOf(k)):/^\d$/.test(k)?k:null;
const active=s=>!!(s.weekly||s.pointTest||s.walk===true||s.walk?.running||s.onTest?.length||s.zoneTests?.length||s.activeZones?.length||Object.values(s.tests||{}).some(Boolean));
const clean=s=>{const {findrNativeAccess,...rest}=s;return rest;};
const open=(s,mode='role')=>({...s,findrNativeAccess:{mode,digits:'0000',cursor:0,typed:'',notice:''}});
const status=s=>s.screen==null||['home','status','normal','reference'].includes(s.screen);
export function nativeAccessSpec(t){return families[t.id]||null;}
export function withNativePracticeAccess(t){
 const spec=nativeAccessSpec(t);if(!spec)return t;
 const original=t.press,choices=practiceAccessChoices(t.roles);
 function begin(s){const first=t.roles[0]?.id;if(active(s)||t.roleLocked?.(s))return s;
  const ready=first&&s.role!==first?original(s,'practice-role:'+first):s;return open(ready);}
 function allowed(s,k){return !!s.findrNativeAccess&&([spec.ok,spec.back,spec.up,spec.down,spec.next,spec.previous].includes(k)||spec.digits&&digit(k)!==null);}
 function press(s,k){
  const a=s.findrNativeAccess;
  if(a){
   if(k===spec.back)return clean(s);
   if(k===spec.ok){
    const code=a.typed||a.digits,role=choices.find(c=>c.code===code);
    if(!role||a.mode==='engineer'&&role.id!=='al3')return {...s,findrNativeAccess:{...a,digits:'0000',typed:'',cursor:0,notice:'Incorrect practice code. Try again.'}};
    if(active(s)||t.roleLocked?.(s))return {...s,findrNativeAccess:{...a,notice:'Finish the active practice test before changing access.'}};
    let base=clean(s);if(base.screen==='commissionPrompt')base=original(base,spec.back);
    // The DX does not open its menu on selecting the same role twice.
    // Re-enter only after a successful practice login from the idle display.
    if(t.id==='morley-dimension-dx'&&base.screen==='normal'&&base.role===role.id&&role.id!=='al1')
     base=original(base,'practice-role:al1');
    const next=original(base,'practice-role:'+role.id);
    return next.role===role.id?next:{...s,findrNativeAccess:{...a,notice:'This practice role is not available in the current exercise.'}};
   }
   if(spec.digits&&digit(k)!==null){const typed=(a.typed+digit(k)).slice(0,4);return {...s,findrNativeAccess:{...a,typed,notice:''}};}
   if(k===spec.next||k===spec.previous){return {...s,findrNativeAccess:{...a,typed:'',cursor:(a.cursor+(k===spec.next?1:3))%4,notice:''}};}
   if(k===spec.up||k===spec.down){let d=a.digits.split('');d[a.cursor]=String((Number(d[a.cursor])+(k===spec.up?1:9))%10);return {...s,findrNativeAccess:{...a,typed:'',digits:d.join(''),notice:''}};}
   return s;
  }
  if(!active(s)&&!t.roleLocked?.(s)){
   if(k===spec.back&&(status(s)||t.id==='notifier-pearl'&&s.role==='al3'&&s.screen==='engineer'))return open(s);
   if(k===spec.ok&&s.screen==='commissionPrompt')return open(s,'engineer');
   if(k===spec.ok&&s.screen==='level1'){
    const v=t.view(s);if(v.matrix?.[v.selected?.[0]]?.[v.selected?.[1]]==='ENABLE CONTROLS')return open(s);
   }
  }
  return original(s,k);
 }
 return {...t,press,beginNativeAccess:begin,nativeAccessAllowed:allowed,nativeAccessChoices:choices,nativeAccessSpec:spec};
}
export function nativeAccessLines(s,spec){
 const a=s.findrNativeAccess;if(!a)return null;
 const digits=a.typed?('●'.repeat(a.typed.length)+'–'.repeat(4-a.typed.length)):a.digits.split('').map((x,i)=>i===a.cursor?'['+x+']':x).join(' ');
 return ['FINDR PRACTICE ACCESS',a.mode==='engineer'?'Engineer training code':'Fictional access code',digits,a.notice||'Confirm with '+(spec.ok==='menu-select'?'Menu / Select':spec.ok==='select'?'✓ Select':'Enter')];
}
