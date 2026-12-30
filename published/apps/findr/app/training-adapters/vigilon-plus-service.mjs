import {trainer} from '../test-builds/gent-vigilon-plus.mjs?findr_release=0.47.86';
const id='gent-vigilon-plus-service',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const zone='menu f4 f4 enter f4 f2 f4 f2 digit-1 f2 demo-strike:1 f1 digit-1 f2 menu';
const masterOff='menu f1 f4 enter f2 f4 f4 f2 f2';
const sectorOff='f2 f4 f1 digit-5 f2 digit-2 f2';
const masterOn='f1 f4 f4 f2 f2',sectorOn='f1 f4 f1 digit-5 f2 digit-2 f2';
const approval='practice-role:al3 demo-scenario:service demo-authorise-service';
const loopStop='menu f4 f4 enter f1 f2 digit-2 f2',loopStart='f1 digit-2 f2 demo-loop-started:2 demo-loop-complete:2 menu';
const scenarios={
 zone:['practice-role:al3 '+zone],
 isolation:[approval,masterOff,sectorOff,'demo-isolation-input demo-clear-input',masterOn,sectorOn,'menu demo-verify-normal'],
 loop:[approval,loopStop,loopStart,'demo-verify-normal'],
 final:[approval,masterOff,sectorOff,'menu',loopStop,loopStart,'menu f1 f4 enter',masterOn,sectorOn,'menu demo-verify-normal']
};
export const routes=Object.freeze(Object.fromEntries(Object.entries(scenarios).map(([k,v])=>[k,v.join(' ').split(' ')])));
function derive(exercise,step){const route=routes[exercise];if(!route||!Number.isInteger(step)||step<0||step>route.length)throw Error('Invalid guided exercise');let panel=trainer.initialState();for(const key of route.slice(0,step)) {const next=trainer.press(panel,key);if(same(next,panel))throw Error('Unreachable route: '+key);panel=next;}return {exercise,step,panel};}
function safe(s){try{return same(s,derive(s.exercise,s.step));}catch{return false;}}
function initial(c={}){if(c.setupActions?.length||c.initialRole!==undefined)throw Error('Unsupported fictional setup');return derive(c.exercise||'zone',0);}
const labels={'practice-role:al3':'Engineering practice role (fictional)','demo-scenario:service':'Open fictional commissioning bench','demo-authorise-service':'Acknowledge fictional scope','demo-strike:1':'Trigger fictional zone 1 detector','demo-isolation-input':'Trigger fictional input','demo-clear-input':'Clear fictional input','demo-loop-started:2':'Observe fictional Loop Started','demo-loop-complete:2':'Observe fictional Loop Complete','demo-verify-normal':'Verify fictional restoration',menu:'Menu On/Off',enter:'Physical Enter (practice role)'};
function controls(s){if(!safe(s))return [];const v=trainer.view(s.panel),next=routes[s.exercise][s.step],out=[];
 const add=(id,label,kind='choice')=>{if(!out.some(x=>x.id===id))out.push({id,label,kind});};
 if(s.panel.role!=='al1')add('menu',labels.menu,'navigation');
 v.softKeys.forEach((x,i)=>{if(x)add('f'+(i+1),'F'+(i+1)+' · '+x,'navigation');});
 if(next?.startsWith('digit-'))for(let i=0;i<10;i++)add('digit-'+i,String(i),'number');
 if(next&&labels[next])add(next,labels[next]);
 return out;}
function press(s,key){if(!safe(s)||key!==routes[s.exercise][s.step])return s;return derive(s.exercise,s.step+1);}
function hint(s,c){const target=c.goal?.path==='step'?c.goal.eq:null;if(!safe(s)||!Number.isInteger(target)||target<=s.step)return null;return {route:routes[s.exercise].slice(s.step,target)};}
function view(s){const v=trainer.view(s.panel);return {...v,note:v.note+' · Guided bench: '+s.step+'/'+routes[s.exercise].length};}
export const vigilonPlusService=Object.freeze({id,title:'Gent Vigilon Plus',image:'gent-vigilon-plus.webp',changesFixture:true,prepare(){},initial,safe,press,hint,controls,view,searchKey:s=>s.exercise+':'+s.step,key:k=>/^\d$/.test(k)?'digit-'+k:/^F[1-4]$/.test(k)?k.toLowerCase():({Enter:'enter',Escape:'menu',m:'menu'})[k]||null});
