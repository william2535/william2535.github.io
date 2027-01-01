// Zone Sketch installation art. Each frame is cropped one source pixel
// inside the tile so a neighbouring sleeve never bleeds in when zoomed.
const sheets={
 palm:{cols:4,w:752,h:804,x:567.5,y:130.5},
 thumb:{cols:4,w:128,h:144,x:143.5,y:58.5},
 drive:{cols:5,w:800,h:720,x:20,y:96}
};
for(const [name,s] of Object.entries(sheets)){
 s.src='./lab-hand-'+name+'.webp';
 if(typeof Image!=='undefined'){
  s.image=new Image();
  s.image.decoding='async';
  s.image.src=s.src;
  s.image.decode?.().catch(()=>{});
 }
}

const clamp=x=>Math.max(0,Math.min(1,x));
const ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const fix=x=>+x.toFixed(3);
const arc=t=>Math.sin(Math.PI*t);
const absolute='display:block;position:absolute;pointer-events:none;transform-origin:0 0;';

function tile(name,n){
 const {cols,w,h,x,y,src}=sheets[name];
 return '<span style="'+absolute+'left:'+(1-x)+'px;top:'+(1-y)+'px;width:'+(w-2)+'px;height:'+(h-2)+
  'px;background:url('+src+') no-repeat '+(-(n%cols)*w-1)+'px '+(-Math.floor(n/cols)*h-1)+'px"></span>';
}

// The two turns are separated by the loose-grip frames. The fixing holds
// its depth throughout the reset so the driver never winds it back out.
function stroke(phase){
 const push=ramp(phase,.23,.42),finish=ramp(phase,.56,.77);
 const pose=phase<.42?Math.round(7*push):phase<.56?
  [7,8,9,0][Math.round(3*clamp((phase-.42)/.14))]:Math.round(7*finish);
 return {pose,depth:.57*push+.43*finish};
}
export function driverProgress(phase){
 return stroke(phase).depth;
}

// A little perspective along the sleeve keeps the forearm in the
// foreground even when the user zooms out to see the entire board.
// Coordinates at the contact point (the origin) stay exactly fixed.
function place(x,y,angle,size,tool,content){
 const slope=Math.max(0,1-size/1.35)/(tool?780:672);
 const perspective=slope?' matrix3d(1,0,0,'+(tool?-slope:0)+',0,1,0,'+(tool?0:-slope)+',0,0,1,0,0,0,0,1)':'';
 return '<span style="'+absolute+'left:'+fix(x)+'px;top:'+fix(y)+'px;transform:rotate('+fix(angle)+
  'rad) scale('+fix(size)+')'+perspective+'">'+content+'</span>';
}

function support(cx,cy,r,t){
 const reach=ramp(t,0,.105),release=ramp(t,.89,1);
 const away=1-reach+release,n=Math.round(7*away);
 const size=r/75;
 const x=cx-size*(145*away+25*arc(reach));
 const y=cy+size*(277*away-23*arc(reach));
 const hand=name=>place(x,y,-.085*away+.033*arc(reach),size,false,tile(name,n));
 // Only the thumb comes in front of the casting. Keep the fingers
 // behind the rim, including while sliding the hand out at the end.
 const mask='radial-gradient(circle at '+fix(cx)+'px '+fix(cy)+'px,transparent '+fix(r-.6)+'px,#000 '+fix(r+.3)+'px)';
 return '<span style="'+absolute+'inset:0;-webkit-mask-image:'+mask+';mask-image:'+mask+'">'+hand('palm')+'</span>'+hand('thumb');
}

// x/y and centre are in stage CSS pixels. The per-screw phase controls
// the wrist, while the optional shared timeline carries both hands
// continuously between the two opposite screw positions.
export function driverFrame(x,y,phase,scale=1,box){
 const t=box?.time??phase;
 if(t<=0||t>=1)return '';
 const radius=box?35*box.scale:75*scale;
 const [cx,cy]=box?.centre??[x,y];
 const shift=box?ramp(t,.40,.60):0;
 const reach=ramp(t,.01,box ? .11 : .215),release=ramp(t,box ? .89 : .785,.99);
 const approach=1-reach,lead=arc(reach),down=arc(release),lift=arc(shift);
 const size=Math.max(.22,Math.min(1.6,radius/99));
 // The two screw positions are symmetric about the projected centre.
 // Interpolate only while lifted clear, not while the screw is turning.
 const travel=box&&t>=.5?1-shift:shift;
 const px=x+2*(cx-x)*travel+size*(300*approach+318*release+36*lift+19*lead);
 const py=y+2*(cy-y)*travel+size*(253*approach+286*release+15*lift-23*lead+29*down);
 const angle=.255-.079*shift+.075*(approach+release);
 const relax=release||shift>0&&shift<.5;
 const pose=relax?[7,8,9,0][Math.min(3,Math.floor((release||shift)*8))]:stroke(phase).pose;
 const contact=reach*(1-release)*(1-lift);
 const shadow='<span style="'+absolute+'left:0;top:0;width:98px;height:25px;transform:rotate(.379rad);'+
  'clip-path:polygon(0 0,100% 30%,100% 100%);background:linear-gradient(90deg,#17202a88,transparent);opacity:'+fix(contact**2)+'"></span>';
 const driver=place(px,py,angle,size*(1+.025*(lift+lead+down)),true,shadow+tile('drive',pose));
 const opacity=ramp(t,0,.04)-ramp(t,.96,1);
 return '<span aria-hidden="true" class="ldriver" style="'+absolute+'inset:0;opacity:'+fix(opacity)+'">'+
  (box?support(cx,cy,radius,t):'')+driver+'</span>';
}
