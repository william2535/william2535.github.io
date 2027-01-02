import {hintText} from './lab-hints.mjs?findr_release=pair-10';
import {outlets,used} from './lab-free-board.mjs?findr_release=pair-10';
import {endId} from './lab-cores.mjs?findr_release=pair-10';

const element=(tag,text,cls)=>{
 const node=document.createElement(tag);
 if(text)node.textContent=text;
 if(cls)node.className=cls;
 return node;
};
const action=(key,label)=>{
 const button=element('button',label,'lsub');
 button.type='button';button.dataset.free=key;
 return button;
};
export function guideCard(card,guide,focus,tool){
 card.hidden=!guide;
 if(!guide)return;
 const {ready,route,message}=guide;
 const e=tool==='wire'&&focus?.pin&&!route.blocked?focus:null;
 const cable=route.cable;
 const show=e&&!ready;
 const step=show?e.role+' · Cable '+e.number+(cable?' · '+(route.message.startsWith('Return')?'Return missing':'Route open'):''):ready?'Checked':cable?'Cable route':'Check board';
 const text=show?hintText(e):message;
 const copy=element('div');
 copy.append(element('b',step),element('span',text));
 card.replaceChildren(copy);
 card.dataset.state=ready?'correct':show&&e.status==='wrong'?'wrong':'pending';
 if(show)card.append(action('show-core-'+e.id,'Show'));
 else if(cable&&tool==='wire')card.append(action('guide-cable','Cable'));
 if(route.paths.length)card.append(action('path','Path'));
}

// The overview is read-only. Opening a row selects a core, never changes
// saved wiring, even when that connection has to be removed first.
export function showPath(wrap,guide){
 const dialog=element('dialog',null,'pfpath');
 dialog.setAttribute('aria-label','Loop path');
 const header=element('header');
 header.append(element('b','Loop path'),action('path-close','Done'));
 dialog.append(header);
 const body=element('div');
 for(const path of guide.route.paths){
  const section=element('section');
  const first=path.cores[0][0];
  const cable=guide.ends.get(endId({run:path.run,line:0,side:first.side})).number;
  section.append(element('small',path.role+' · Cable '+cable),element('h3',path.a+' → '+path.b));
  for(const row of path.cores){
   const [a,b]=row.map(e=>guide.ends.get(endId({run:e.run.id,line:e.line,side:e.side})));
   const next=[a,b].find(e=>e.status==='wrong'||e.status==='loose')||a;
   const button=action('show-core-'+next.id,'');
   button.dataset.state=next.status;
   button.append(element('strong',a.colour),element('span',a.label+' → '+b.label),
    element('small',!next.stripped?'Strip':({wrong:'Move',loose:'Loose',pending:'Fitted',correct:'Checked'})[next.status]));
   section.append(button);
  }
  body.append(section);
 }
 const footer=element('div',null,'pfpathfoot');
 footer.textContent=guide.route.message||(!guide.ready&&guide.pending.length?
  'Follow each pair, then check the return at the same panel.':guide.message);
 if(guide.route.cable)footer.append(action('guide-cable','Show route'));
 dialog.append(body,footer);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 wrap.append(dialog);dialog.showModal();
}

export function hintPorts(board,cable,first){
 if(!cable)return [];
 const a=board.objects.find(o=>o.id===cable.a),b=board.objects.find(o=>o.id===cable.b);
 function nearest(o,to){
  const dist=p=>Math.hypot(p.x-to.x,p.y-to.y);
  return outlets(o).filter(p=>!used(board,p.key)).sort((p,q)=>dist(p)-dist(q))[0]?.key;
 }
 return [first?.owner!==a.id&&nearest(a,b),first?.owner!==b.id&&nearest(b,a)].filter(Boolean);
}
