import {leads} from './lab-intruder-circuit.mjs?findr_release=pair-12';
import {sleeveSlope} from './lab-driver.mjs';

// The wire stays on the board. Lift one of its ends into the foreground
// at a time. All distances below are in the Zone Sketch glove artwork's
// native scale. The cutter head, sleeves and cable share a contact point.
const {min,max,sin,cos,PI}=Math;
const round=x=>+x.toFixed(3);
const smooth=(t,a,b)=>{const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
const absolute='position:absolute;display:block;pointer-events:none;transform-origin:0 0;';
const at=(x,y)=>'left:'+round(x)+'px;top:'+round(y)+'px;';
const move=(x,y)=>'translate('+round(x)+' '+round(y)+')';
const rotate=a=>'rotate('+round(a*180/PI)+')';
const sheet={
 palm:[752,804,4,506,143],thumb:[128,144,4,82,71],drive:[800,720,5,180,130]
};
function glove(name,n,x,y,angle,k,viewport){
 const [w,h,cols,dx,dy]=sheet[name];
 // Clip the screwdriver out of the shared grip. The pivot, jaw shoulders
 // and both insulated handles are drawn independently under the fingers.
 const right=name==='drive';
 const clip=right?'clip-path:polygon(139px 0,139px 109px,152px 135px,174px 158px,144px 172px,139px 213px,100% 100%,100% 0);':'';
 const slope=sleeveSlope(x,y,angle,k,right,viewport,true);
 const perspective=' matrix3d(1,0,0,'+(right?-slope:0)+',0,1,0,'+(right?0:-slope)+',0,0,1,0,0,0,0,1)';
 return '<span style="'+absolute+at(x,y)+'transform:rotate('+round(angle)+'rad) scale('+round(k)+')'+perspective+'">'+
  '<span style="'+absolute+at(1-dx,1-dy)+clip+'width:'+(w-2)+'px;height:'+(h-2)+'px;background:url(./lab-hand-'+name+
  '.webp) no-repeat '+(-1-w*(n%cols))+'px '+(-1-h*Math.floor(n/cols))+'px"></span></span>';
}

const gradient=(id,stops,dir='x2="0" y2="1"')=>'<linearGradient id="sn-'+id+'" '+dir+'>'+
 stops.map((colour,i)=>'<stop offset="'+round(i/(stops.length-1))+'" stop-color="'+colour+'"/>').join('')+'</linearGradient>';
const finish=
 gradient('fp',['#7b101c','#d92729','#ff5e50','#e73234','#b41622','#79121c'])+
 gradient('alarm',['#8f9ca2','#eeeeec','#ffffff','#e8e9e4','#c2c6c1','#81898d'])+
 gradient('steel',['#5c707e','#ced9df','#f8fbfb','#a4b6c0','#768697'],'x2=".28" y2="1"')+
 gradient('edge',['#8d9ba5','#e0e7eb','#a6b6c3','#596978','#eff6fb'],'x2="1" y2=".25"')+
 gradient('guard',['#7f1118','#ee3428','#ff6051','#dc171c','#8e0c16'])+
 gradient('pad',['#bf740b','#ffd03b','#fff286','#ffbe0e','#c16b0e'])+
 gradient('copper',['#a05222','#ffcb80','#e28943','#a04017']);

// Each handle and the opposite jaw are a single forging. Reflecting in
// the long axis puts both halves on precisely the same pivot pin.
const grip='<path d="M0 -14 Q17 -11 34 -17 L39 -6 9 9Z" fill="url(#sn-steel)" stroke="#34404a" stroke-width="2"/>'+
 '<path d="M26 -19 Q27 -24 38 -24 L44 -24 L49 -33 Q56 -38 64 -35 L71 -30 Q102 -37 150 -34 L194 -28 Q204 -26 203 -18 L201 -10 Q199 -5 191 -6 L111 -10 Q84 -10 72 -4 L61 0 Q55 3 48 -4 L29 -4Z" fill="url(#sn-guard)" stroke="#73131c" stroke-width="1.8"/>'+
 '<path d="M50 -33 Q56 -36 62 -33 L68 -28 L61 -5" fill="none" stroke="#ff8374" stroke-width="2.1"/>'+
 '<path d="M74 -26 Q127 -35 194 -23 L191 -11 Q105 -18 72 -9Z" fill="url(#sn-pad)"/>'+
 '<path d="M78 -22 L92 -24 M76 -17 L91 -19 M75 -12 L90 -14" stroke="#b66512" stroke-width="2.6"/>';
const blade='<path d="M-54 0 Q-50 14 -25 21 L4 19 L8 2 L-17 .4Z" fill="url(#sn-steel)" stroke="#495866" stroke-width="1.5"/>'+
 '<path d="M-53 0 Q-40 7 -17 8 L-10 0Z" fill="url(#sn-edge)"/>'+
 '<path d="M-53 0 L-17 .2" stroke="#f8ffff" stroke-width="1.65"/>'+
 '<path d="M-48 8 Q-33 20 -13 18" fill="none" stroke="#667b89" stroke-width="1.4"/>';
const pin='<path d="M-13 -19 L11 -18 22 -9 20 13 12 19 -13 19 -18 13 -18 -12Z" fill="url(#sn-steel)" stroke="#4e6272" stroke-width="1.8"/>'+
 '<circle r="11" fill="url(#sn-edge)" stroke="#768d9c" stroke-width="1.5"/><circle r="9" fill="url(#sn-steel)"/>'+
 '<path d="M-11 1A11 11 0 0 1 9 -6" fill="none" stroke="#f3fafb" stroke-width="1.2"/>';

function bundle(colours,spread){
 const r=colours.length===2?4.45:3.02;
 return colours.map((color,i)=>{
  const j=i-(colours.length-1)/2;
  const y=round(j*min(8.8,14/(colours.length-1)));
  const end=round(y+j*spread*(colours.length===2?22:13));
  const path='M122 '+y+' C166 '+y+' 179 '+end+' 215 '+end;
  const wire=(stroke,w,dy=0)=>'<path d="'+path+'" transform="translate(0 '+dy+')" stroke="'+stroke+'" stroke-width="'+w+'" fill="none"/>';
  return '<rect x="213" y="'+(end-r*.59)+'" width="20" height="'+r*1.18+'" fill="url(#sn-copper)"/>'+
   wire('#181b21',2*r+.9)+wire(color,2*r)+wire('#ffffff65',r*.49,-.34*r);
 }).join('');
}
function sleeve(alarm,drop){
 const jacket=alarm?'url(#sn-alarm)':'url(#sn-fp)';
 return '<g transform="'+rotate(drop*3.7)+'">'+
  '<rect x="0" y="-10.5" width="115" height="21" fill="'+jacket+'"/>'+
  '<path d="M1 -10.5H114M1 10.5H114" stroke="#20182290" stroke-width="1"/>'+
  '<ellipse cx="0" rx="2.6" ry="10.5" fill="#492b2e" stroke="'+(alarm?'#dae1e3':'#fb5149')+'" stroke-width="1.6"/>'+
  '<text x="63" y="3" font-family="Arial,sans-serif" font-size="9" font-weight="700" letter-spacing="1" fill="'+(alarm?'#354253':'#ffeee2')+'">'+(alarm?'ALARM':'FIRE')+'</text></g>';
}

// Bend the slack behind the support glove. The jacket diameter is
// projected at the board, increasing towards the hand in the foreground.
function slack(ax,ay,r,alarm){
 const points=[];
 for(let i=0;i<=18;i++){
  const u=i/18,b=1-u;
  const x=b*b*(1+2*u)*ax-216*b*u*u;
  const y=b*b*(ay+u*(2*ay+225));
  const dx=-6*u*(b*ax+72-108*u);
  const dy=3*b*(75-(225+2*ay)*u);
  const m=(r+(10.5-r)*u)/max(.01,Math.hypot(dx,dy));
  points.push([x,y,dy*m,dx*m]);
 }
 const reverse=points.slice().reverse();
 const edge=(p,f)=>p.map(([x,y,v,u])=>round(x+v*f)+','+round(y-u*f)).join(' ');
 const line=(tone,width,dy)=>{
  return '<polygon fill="'+tone+'" points="'+edge(points,dy-width)+' '+edge(reverse,dy+width)+'"/>';
 };
 return line(alarm?'#979fa7':'#8e121d',1,0)+
  line(alarm?'#e7e8e1':'#d62a31',.8,-.16)+line(alarm?'#fff':'#fd6257',.23,-.43);
}

export function snipsFrame(s,geo,canvas){
 const a=s.animation;
 if(!s.wood||a?.kind!=='strip'||!(a.t>0&&a.t<1))return '';
 const path=geo.runs?.[a.i];
 if(!path||path.length<2)return '';
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!(w&&h))return '';
 const end=a.t>=.5;
 const t=a.t*2-(end?1:0);
 const enter=smooth(t,0,.15),out=smooth(t,.83,1);
 const alpha=smooth(t,0,.075)-smooth(t,.93,1);
 if(alpha<=0)return '';
 const extended=enter-out;
 const [x,y]=path.at(end?-1:0),[u,v]=path.at(end?-2:1);
 const reach=(geo.scale??1)*(s.job?.boxes?39:7)/max(.01,Math.hypot(x-u,y-v));
 const [sx,sy]=geo.stripEnds?.[Number(end)]??[x+(x-u)*reach,y+(y-v)*reach];
 const viewport={width:w,height:h};
 const scale=min(1.22,w/596,h/414);
 // One light nip, relax, roll to the other face, then draw the offcut
 // along the axis. The two wrists move against one another under load.
 const nick=smooth(t,.195,.286)-smooth(t,.312,.387);
 const bite=smooth(t,.39,.48)-smooth(t,.734,.822);
 const roll=smooth(t,.31,.435);
 const pull=smooth(t,.532,.725);
 const tug=smooth(t,.46,.6)-smooth(t,.65,.785);
 const lift=1-smooth(t,.052,.197)+smooth(t,.782,1);
 const drop=smooth(t,.762,1);
 const spread=smooth(t,.66,.827);
 const bladeAngle=.217-.112*nick-.15*bite;
 const cableAngle=-.50-.12*(1-extended)-.045*tug+.035*(end?1:-1);
 const k=scale*(.62+.38*extended);
 const centerX=w*.442+max(-w*.067,min(w*.054,(sx-w*.46)*.23));
 const centerY=h*.42+max(-h*.14,min(h*.14,(sy-h*.42)*.25));
 const cx=centerX-k*108-13*k*tug-28*k*pull-85*k*(1-extended);
 const cy=centerY+k*63+11*k*tug+155*k*(1-extended);
 const point=(i,j)=>[cx+k*(cos(cableAngle)*i-sin(cableAngle)*j),cy+k*(sin(cableAngle)*i+cos(cableAngle)*j)];
 const local=(i,j)=>[(cos(cableAngle)*(i-cx)+sin(cableAngle)*(j-cy))/k,(-sin(cableAngle)*(i-cx)+cos(cableAngle)*(j-cy))/k];
 const [ax,ay]=local(sx,sy);
 const ang=1.07+.145*roll-.046*nick+.043*tug+.20*lift;
 const travel=129*pull;
 const biteX=132+travel+3*roll-25*lift;
 const biteY=63*lift-1.7*nick+2.2*bite;
 const px=biteX+37*cos(ang),py=biteY+37*sin(ang);
 const [rx,ry]=point(px+133*cos(ang)-4*sin(ang),py+133*sin(ang)+4*cos(ang));
 const wrist=ang+cableAngle;
 const transform=move(px,py)+' '+rotate(ang);
 const palmAngle=cableAngle+.50;
 const n=Math.round(7*(1-extended));
 const colors=s.alarm?leads.slice(0,s.cores?.(a.i)||4):['#a85b31','#1597ed'];
 const jacket=s.alarm?'url(#sn-alarm)':'url(#sn-fp)';
 const back='<g transform="'+transform+'"><g transform="'+rotate(-bladeAngle)+'">'+grip+blade+'</g></g>';
 const front='<g transform="'+transform+'"><g transform="'+rotate(bladeAngle)+' scale(1 -1)">'+grip+blade+'</g>'+pin+'</g>';
 const wire=slack(ax,ay,min(10.5,(geo.scale??1)*3.65/k),s.alarm);
 const split=travel>.5?'<ellipse cx="123" rx="3" ry="10.5" fill="#9ca9b8" stroke="#eff4f4" stroke-width="1"/>':'';
 const off=point(123+travel,0);
 const falling=move(off[0]+k*40*drop,off[1]+k*630*drop*drop)+' '+rotate(cableAngle)+' scale('+round(k)+')';
 // Mirror the two active jaws about the cable. The rear blade passes
 // behind the insulation while the near bevel passes over the sleeve.
 const scene=move(cx,cy)+' '+rotate(cableAngle)+' scale('+round(k)+')';
 const open='<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" style="'+absolute+'inset:0;width:100%;height:100%;stroke:none;fill:none">';
 const svg=open+'<defs>'+finish+'</defs><g transform="'+scene+'">'+back+
  '<rect x="-9" y="-10.5" width="132" height="21" fill="'+jacket+'"/>'+split+
  bundle(colors,spread)+'</g><g transform="'+falling+'">'+sleeve(s.alarm,drop)+'</g><g transform="'+scene+'">'+front+'</g></svg>';
 const pose=Math.round(2*nick+4*bite);
 return '<span aria-hidden="true" class="lsnips" style="'+absolute+'left:0;top:0;width:'+w+'px;height:'+h+'px;overflow:hidden;opacity:'+round(alpha)+'">'+
  open+'<g transform="'+scene+'">'+wire+'</g></svg>'+glove('palm',n,cx,cy,palmAngle,k,viewport)+svg+
  glove('thumb',n,cx,cy,palmAngle,k,viewport)+glove('drive',pose,rx,ry,wrist-.37,k,viewport)+'</span>';
}
