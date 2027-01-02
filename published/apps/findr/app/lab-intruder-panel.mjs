// Millimetres in the Wiring Lab camera frame. Each manufacturer's connection
// layout drives BOTH the 3D screws and the interactive lead endpoints. Depth,
// unlabelled board detail and cable runs are illustrative. No supply wiring.
import {elite48} from './lab-intruder-elite.mjs?findr_release=pair-6';
import {gd48} from './lab-intruder-galaxy.mjs?findr_release=pair-6';
import {cp50} from './lab-intruder-orisec.mjs?findr_release=pair-6';

const lip=.85;
const fillet=(w,h)=>Math.min(w,h)*.42;

export function bank(x,y,labels,title='',side=0,pitch=5){
  // side 0 = bottom edge. -1 = left edge. 1 = right edge. Order is
  // always left to right or top to bottom, including the right-hand bank.
  const names=labels.split(' ');
  const span=(names.length-1)*pitch,start=side?y:x;
  const extent={pitch,start,end:start+span};
  const pins=names.map((label,i)=>{
    const a=x+(side?0:i*pitch),b=y+(side?i*pitch:0);
    return {x:a,y:b,z:30,label,extent,entry:[a+side*pitch*1.2,b+(side?0:pitch*1.2),30]};
  });
  return {pins,title,side,pitch};
}

export function makePanel(design){
  const {panel,lid,...profile}=design(bank);
  // Training coordinates in the cabinet frame. Share the aperture and
  // conductor positions with both the guided and free board renderers.
  const {entries}=profile;
  function cableEntry(leg,line,count=profile.pins[leg]?.length||4,totalRuns=entries.length){
    const n=entries.length,index=leg%n,[x,y,w,h]=entries[index];
    const rows=Math.ceil((totalRuns-index)/n);
    const width=Math.max(w,h),height=Math.min(w,h);
    const row=(Math.floor(leg/n)-(rows-1)/2)*Math.min(3.8,(height-6)/Math.max(1,rows-1));
    // An additional run in the same grommet has less room beside the
    // curved edge. Leave clearance for the sleeve at both ends of its row.
    const radius=fillet(w,h),dy=Math.max(0,Math.abs(row)-height/2+radius);
    const reach=Math.sqrt(Math.max(0,(radius-lip-1.56)**2-dy**2));
    const span=Math.min(width-5,width-2*radius+2*reach);
    const lane=(line-(count-1)/2)*Math.min(4.8,span/Math.max(1,count-1));
    return w>=h?[x+lane,y+row,0]:[x+row,y+lane,0];
  }
  return {...profile,cableEntry,panel:(m,register)=>panel(hardware(m,register,entries)),lid:(m,status)=>lid(hardware(m),status)};
}
export const panels={
  'texecom-premier-elite':makePanel(elite48),
  'galaxy-dimension':makePanel(gd48),
  'orisec-cp':makePanel(cp50)
};

const shell='#e9edeb',fold='#c5d0d2',steel='#98a6aa',silver='#cfd5d6',black='#0a131a';
const gold='#d3b064',white='#f4f7f4',green='#096346',silk='#edf5da',dark='#202a34';

export function hardware(m,register,entries=[]){
  const {box,cyl,ring,text,tube,screw}=m;
  function rounded(x,y,z,w,h,d,r,col){
    const u=w/2-r,v=h/2-r;
    box(x,y,z,2*u,h,d,col);
    for(const i of [-1,1]){
      box(x+i*(u+r/2),y,z,r,2*v,d,col);
      for(const j of [-1,1]){
        const a=(i>0?(j>0?0:3):(j>0?1:2))*Math.PI/2;
        ring(x+i*u,y+j*v,z,.001,r,d,col,a,a+Math.PI/2,4);
      }
    }
  }
  const opening=(x,y)=>entries.some(([u,v,w,h])=>Math.abs(x-u)<w/2&&Math.abs(y-v)<h/2);
  // Slice the central sheet around the cable entries on both skins.
  // Each window has a continuous rolled lip and a visible inner wall.
  function plate(w,h,z,d,r,col){
    if(!entries.length)return rounded(0,0,z,w,h,d,r,col);
    const side=w/2-r;
    for(const s of [-1,1]){
      box(s*(side+r/2),0,z,r,h-2*r,d,col);
      for(const t of [-1,1]){
        const a=(s>0?(t>0?0:3):(t>0?1:2))*Math.PI/2;
        ring(s*side,t*(h/2-r),z,.001,r,d,col,a,a+Math.PI/2,8);
      }
    }
    const bands=[...new Set([-h/2,h/2,...entries.flatMap(([,y,,b])=>[y-b/2,y+b/2])])].sort((a,b)=>a-b);
    for(let i=1;i<bands.length;i++){
      const a=bands[i-1],b=bands[i],y=(a+b)/2;
      const edges=[-side,side,...entries.filter(([,v,,d])=>Math.abs(y-v)<d/2)
        .flatMap(([x,,w])=>[x-w/2,x+w/2])].sort((a,b)=>a-b);
      for(let j=0;j<edges.length;j+=2){
        const l=edges[j],u=edges[j+1];
        if(u>l)box((l+u)/2,y,z,u-l,b-a,d,col);
      }
    }
    if(!m.quad)return; // pin-only inventory
    for(const [x,y,w,h] of entries){
      function loop(radius,inset,t){
        const points=[];
        for(let i=0;i<4;i++){
          const u=x+(i===0||i===3?1:-1)*(w/2-radius-inset);
          const v=y+(i<2?1:-1)*(h/2-radius-inset);
          for(let j=0;j<=8;j++){
            const a=(i+j/8)*Math.PI/2;
            points.push([u+radius*Math.cos(a),v+radius*Math.sin(a),t]);
          }
        }
        return points;
      }
      function band(a,b,c){
        a.forEach((p,i)=>{
          const j=(i+1)%a.length;
          m.quad(p,a[j],b[j],b[i],c);
        });
      }
      const radius=fillet(w,h);
      const inside=loop(radius-lip,lip,z+.2),outside=loop(radius-lip,lip,z+d-.2);
      band(loop(.01,0,z+d),loop(radius,.1,z+d),col);
      band(loop(radius,.1,z+d),outside,steel);
      band(outside,inside,dark);
      band(inside,loop(radius,.1,z),steel);
      band(loop(radius,.1,z),loop(.01,0,z),col);
    }
  }
  function cabinet(w,h,lip=14,tone=shell){
    plate(w,h,0,3,3,fold);
    plate(w-4,h-4,3,1,3,tone);
    for(const side of [-1,1]){
      box(side*(w/2-1.1),0,3,2.2,h-4,38,fold);
      box(side*(w/2-2),0,39,4,h-5,2,tone);
      box(0,side*(h/2-1),3,w,2,38,fold);
      box(0,side*(h/2-lip/2),39,w-4,lip,2,tone);
      box(0,side*(h/2-lip),39,w-5,.86,1.7,steel);
      box(0,side*(h/2-3),41,w-4,.65,.09,white);
    }
  }
  // Plain metal covers. Test feedback appears on the keypad.
  function cover(w,h,screws=[[0,-100]],tone=shell){
    rounded(0,0,41.3,w,h,2,3,steel);
    rounded(0,0,43.3,w-.6,h-.6,1.8,3,fold);
    rounded(0,0,45.1,w-4,h-4,1.5,3,tone);
    for(const [x,y] of screws){
      cyl(x,y,46.6,4.7,.25,steel,4.7,20);
      screw(x,y,48.5,3.82,x*.17+y*.26);
    }
  }
  function knockout(x,y,r=9){
    if(opening(x,y))return;
    cyl(x,y,4,r,.28,steel,r,24);
    cyl(x,y,4.3,r-.75,.68,shell,r-1.2,24);
    box(x,y+r-1,4.75,3,2,.3,fold);
  }
  function slot(x,y,w,h){
    if(opening(x,y))return;
    const r=Math.min(w,h)*.47;
    rounded(x,y,4.8,w,h,.45,r,steel);
    rounded(x,y,5.25,w-1.5,h-1.5,.15,r-.75,'#3c4953');
  }
  function fixing(x,y){
    cyl(x,y,4,8,2,fold,6.8,18);
    cyl(x,y,6,5,.52,steel,5,18);
    cyl(x,y,6.6,2.85,.21,dark,2.85,12);
  }
  function board(x,y,w,h,mask=green){
    box(x,y,4,w+4,h+4,1,fold);
    box(x,y,13,w,h,2,'#ad9357');
    box(x,y,15,w,h,1,mask);
    for(const i of [-1,1])for(const j of [-1,1]){
      const a=x+i*(w/2-5),b=y+j*(h/2-5);
      cyl(a,b,5,4.7,8,fold,3.5,12);
      cyl(a,b,16,3.38,.28,silver,3.38,16);
      screw(a,b,17.87,2.6,x*.31+b*.28);
    }
  }
  function terminals({pins,title,side,pitch:p},colour='#25323a'){
    // The practice board can use every rendered field terminal, including
    // zones outside the two sample detector circuits.
    register?.(pins,title);
    const a=pins[0],b=pins.at(-1),x=(a.x+b.x)/2,y=(a.y+b.y)/2;
    // Legend text is raised onto the clamp lip to stay readable at a tilt.
    const span=p*pins.length-.14;
    const block=(u,v,q,z,w,d,h,c)=>box(u+side*q,v+(side?0:q),z,side?d:w,side?w:d,h,c);
    const print=(u,v,q,str,h,w)=>text(str,u+side*q,v+(side?0:q),30.52,h,silk,-side*Math.PI/2,w);
    block(x,y,1,16.1,span,15,12.55,colour);
    block(x,y,-4.65,28.65,span,4.2,1.78,'#182629');
    block(x,y,.08,28.65,span,5.24,.15,colour);
    block(x,y,2.86,28.68,span,.44,1.24,'#65767c');
    block(x,y,8.17,28.69,span,.46,1.14,'#485c5f');
    if(title){
      block(x,y,-8.6,16.1,span,3.94,14.31,'#0c4937');
      print(x,y,-8.57,title,2.48,span-1.2);
    }
    for(const [i,pin] of pins.entries()){
      const {x:u,y:v,label}=pin;
      print(u,v,-4.68,label,label.length===1?3.61:2.41,p-.28);
      if(i)block(u-(side?0:p/2),v-(side?p/2:0),2.9,28.89,.35,10.98,1.45,'#485761');
      cyl(u,v,28.82,p*.47,.11,black,p*.47,16);
      ring(u,v,28.93,p*.395,p*.47,1.4,'#64737a',0,2*Math.PI,16);
      screw(u,v,30,p*.366,(u+v)*.51);
      block(u,v,5.73,28.71,p*.83,4.23,.11,'#020b10');
      block(u,v,4.01,28.9,p*.77,.92,.3,'#ad905c');
      block(u,v,4.69,29,p*.69,.59,.44,'#e5bf73');
      block(u,v,7.47,28.92,p*.75,.55,.46,steel);
    }
  }
  // Shared components and traces sit just clear of the solder mask.
  function track(...points){
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i];
      box((x+u)/2,(y+v)/2,16.01,Math.hypot(x-u,y-v),.48,.035,'#2c8662',Math.atan2(v-y,u-x));
    }
  }
  function smd(x,y,col=dark){
    box(x,y,16.09,3.51,1.7,.62,silver);
    box(x,y,16.71,2.17,1.74,.41,col);
  }
  function ic(x,y,w,h,n,label=''){
    for(let i=0;i<n;i++)for(const s of [-1,1]){
      const p=((i+.5)/n-.5)*(h-1);
      box(x+s*w/2,y+p,16.1,3,.54,.92,silver);
      if(w===h)box(x+p,y+s*h/2,16.1,.54,3,.92,silver);
    }
    box(x,y,16.35,w,h,2.28,black);
    box(x,y,18.63,w-.8,h-.8,.37,'#28323a');
    cyl(x-w*.34,y-h*.34,19,.58,.08,black,.56,10);
    if(label)text(label,x,y,19.1,Math.min(w*.24,3.8),'#b2bcb8',0,w*.8);
  }
  function header(x,y,n,vertical=false,colour=black){
    box(x,y,16.2,vertical?4:3*n,vertical?3*n:4,3,colour);
    for(let i=0;i<n;i++){
      const d=(i-(n-1)*.5)*3;
      box(x+(vertical?0:d),y+(vertical?d:0),19.2,1.1,1.1,3.5,gold);
    }
  }
  function capacitor(x,y,r=6){
    cyl(x,y,16.1,r+.32,1,black,r+.32,18);
    cyl(x,y,17.1,r,13,'#19344c',r,18);
    cyl(x,y,30.1,r,.9,'#435968',r-.4,18);
    cyl(x,y,31,r-.8,.35,silver,r-.9,18);
    for(let j=0;j<2;j++)box(x,y,31.35,1.3*r,.43,.08,steel,.5+Math.PI*j/2);
  }
  function fuse(x,y,ref,vert=false){
    const r=vert?Math.PI/2:0;
    box(x,y,16.1,22,5,1.1,'#133d33',r);
    tube([[-9,0],[9,0]].map(([k])=>[x+(vert?0:k),y+(vert?k:0),20.2]),1.82,'#b1c8ce',10);
    for(const s of [-1,1])box(x+(vert?0:s*8.5),y+(vert?s*8.5:0),17.2,4.6,5.4,5,silver,r);
    box(x,y,22.02,10,.6,.12,white,r);
    text(ref,x+(vert?-4:0),y+(vert?0:-4),16.2,2.2,silk,r);
  }
  function barcode(x,y,w=29){
    box(x,y,16.11,w,10,.21,white);
    for(let i=0;i<31;i++)box(x+(i-15)*w/34,y,16.32,w/42*(i%5===0?1:.48),7,.09,black);
  }
  function smps(x,y,w,h){
    rounded(x,y,4,w,h,28,3,'#101b24');
    rounded(x,y,32,w-2,h-2,2,2,'#313d46');
    for(const s of [-1,1]){
      for(let i=-w*.365;i<w*.38;i+=4)box(x+i,y+s*(h/2-7),34,2.6,9,.15,black);
      for(let i=-h*.26;i<h*.28;i+=4)box(x+s*(w/2-5),y+i,34,6,2.5,.15,black);
    }
    box(x,y,34,w-18,h-27,.17,'#f3c636');
    text('!',x,y-5,34.22,11,black);
    text('POWER SUPPLY',x,y+5,34.22,4.8,black,0,w-23);
  }
  function battery(x,y,redOnLeft=true){
    rounded(x,y,4,151,94,31,2,black);
    rounded(x,y-1,35,151,94,2,2,'#242f38');
    box(x,y-43,37,150,1,.41,'#4d575d');
    box(x,y+3,37,116,61,.25,'#e9edeb');
    box(x,y-19,37.25,116,17,.09,'#193955');
    text('STANDBY',x-22,y-19,37.4,9,white);
    text('12 V   7 Ah',x+31,y-19,37.4,7.8,white);
    text('SEALED LEAD ACID BATTERY',x,y,37.4,5.73,dark);
    for(let j=0;j<5;j++){
      box(x-14,y+8+j*3.4,37.31,72-(j%3)*6,1,.1,'#54636b');
      box(x+35+j*3.4,y+15,37.31,j%2?2.6:1.4,14,.1,dark);
    }
    const ends=[];
    for(const s of [-1,1]){
      const a=x+s*61,positive=s===(redOnLeft?-1:1),colour=positive?'#e94439':'#10171b';
      box(a,y-40,37,17,12,.83,colour);
      box(a,y-40,37.83,12,6,.56,silver);
      box(a,y-40,38.4,7,8,1.21,colour);
      text(positive?'+':'−',a,y-29,37.1,6.8,white);
      ends[positive?0:1]=[a,y-40,39];
    }
    return ends;
  }
  function cable(points,col,r=1.52){
    const path=[];
    for(let i=0;i<points.length-1;i+=3){
      const [a,b,c,d]=points.slice(i,i+4);
      for(let j=i?1:0;j<=12;j++){
        const t=j/12,u=1-t;
        path.push(a.map((v,k)=>v*u**3+3*b[k]*u*u*t+3*c[k]*u*t*t+d[k]*t**3));
      }
    }
    tube(path,r,col,8);
  }
  return {m,rounded,plate,cabinet,cover,knockout,fixing,slot,board,terminals,track,smd,ic,header,
    capacitor,fuse,barcode,smps,battery,cable};
}
