// The tip is the projected origin. The tool and the gloved hand pivot
// around this point, keeping the PH bit seated as the fixing moves.
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const fix=x=>+x.toFixed(2);
const tau=2*Math.PI;

// Two drives with a short pause for the hand to re-grip. The screw in
// the board uses this same progress for its angle and insertion depth.
export function driverProgress(t){
 return (ease(t,.27,.46)+ease(t,.54,.74))*.5;
}

const linear=(id,stops,dir='x2="0" y2="1"')=>
 '<linearGradient id="ldrv-'+id+'" '+dir+'>'+
 stops.map(([p,c])=>'<stop offset="'+p+'%" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
const defs='<defs>'+
 linear('shell',[[0,'d08a04'],[8,'ffda28'],[19,'fff07a'],[28,'ffe033'],[51,'ffcc10'],[72,'efac03'],[91,'af6508'],[100,'875007']])+
 linear('rubber',[[0,'131820'],[14,'35404c'],[24,'515965'],[34,'333944'],[69,'1b2028'],[92,'10141a'],[100,'262e37']])+
 linear('steel',[[0,'363d47'],[7,'8a96a0'],[20,'f8ffff'],[28,'aabac7'],[50,'778693'],[66,'36414c'],[80,'202935'],[93,'8e99a5'],[100,'2f3944']])+
 linear('fabric',[[0,'111721'],[16,'414a55'],[34,'48535f'],[56,'303944'],[78,'222932'],[100,'10141a']])+
 linear('grip',[[0,'0d1217'],[23,'343b45'],[39,'495460'],[60,'2c353d'],[86,'171c23'],[100,'06080c']],'x1="0" y1=".45" x2="1" y2=".18"')+
 linear('cuff',[[0,'835205'],[21,'ffb808'],[49,'ffdf3a'],[91,'df8605'],[100,'a6650d']],'x1="0" y1="0" x2="1" y2=".2"')+
 '<pattern id="ldrv-knit" patternUnits="userSpaceOnUse" width="4" height="4"><path d="M0 2L2 4 4 2M0 0L2 2 4 0" stroke="#b5c3d0" stroke-width=".62" opacity=".36"/></pattern></defs>';

// The hex shaft and the moulded grip rotate together. Project the facets
// nearest the viewer, with a brighter reflection on the upper faces.
const frames=[];
function tool(progress){
 const frame=Math.round(progress*2*64)%64;
 if(frames[frame])return frames[frame];
 const angle=frame*tau/64;
 function facets(teeth,shape){
  let parts='';
  for(let i=0;i<teeth;i++){
   const a=angle+tau*i/teeth;
   if(Math.cos(a)>0)parts+=shape(Math.sin(a),Math.cos(a),i);
  }
  return parts;
 }
 const flutes=facets(4,s=>{
  const v=fix(s*3.9);
  return '<path fill="'+(s<-.2?'#dce8f1':'#293542')+'" d="M1 0L6 '+fix(s*2.6)+' 13 '+v+' 16 '+v+' 7 '+fix(v*.42)+'Z"/>';
 });
 const stem=facets(6,(s,c)=>{
  const y=fix(s*4.3),h=fix(c*1.25);
  return '<path d="M12 '+y+'H76v'+h+'H12Z" fill="'+(s<-.19?'#f6fbff':'#11181f')+'" opacity=".55"/>';
 });
 const ribs=facets(6,(s,c,i)=>{
  const y=fix(13.5*s),h=fix(7*c);
  return '<path d="M87 '+y+'Q98 '+fix(12*s)+' 115 '+fix(19*s)+'" stroke="'+(i%2?'#ffc409':'#ffdf36')+'" stroke-width="'+h+'"/>';
 });
 const html=`
 <path fill="url(#ldrv-steel)" d="M0-.75 6-2.75 12-4.4H78V4.4H12L6 2.75 0 .75Z"/>
 ${flutes}${stem}
 <path fill="url(#ldrv-rubber)" d="M66-5H76V5H66Z"/>
 <path fill="url(#ldrv-shell)" d="M71-7H77Q85 0 77 7H71Q76 0 71-7"/>
 <path fill="url(#ldrv-rubber)" d="M76-16C97-8 113-22 127-23L187-25Q205-25 205 0T187 25L127 23C113 22 97 8 76 16Q86 0 76-16"/>
 ${ribs}
 <path fill="url(#ldrv-shell)" d="M76-16H83Q94 0 83 16H76Q85 0 76-16"/>
 <path fill="url(#ldrv-steel)" d="M76-16H78Q87 0 78 16H76Q85 0 76-16"/>
 <path fill="url(#ldrv-shell)" d="M115-21L181-25Q201-25 201 0T181 25L115 21Q133 0 115-21"/>
 <path fill="url(#ldrv-rubber)" d="M122-22H130Q148 0 130 22H122Q140 0 122-22"/>
 <ellipse cx="188" rx="13" ry="23.5" fill="#342e1c"/><ellipse cx="190" rx="12" ry="21.5" fill="url(#ldrv-shell)"/>
 <g transform="translate(190 0) scale(.54 1) rotate(${fix(angle*360/tau)})">
 <circle r="14" fill="#1f252c"/><path d="M0-8V8M-8 0H8" stroke="#e8eced" stroke-width="4"/>
 </g>`;
 frames[frame]=html;
 return html;
}

const palm=`<path fill="url(#ldrv-fabric)" stroke="#111820" stroke-width="1.4" d="M102-14Q98-40 127-43L153-45Q169-53 185-42L208-22Q223-9 225 4L226 42 190 60Q153 66 125 45L100 19Z"/>`;
const arm=`<path fill="url(#ldrv-fabric)" d="M211-20Q234-30 249-20L545-35V103L244 75 218 66Z"/>
 <path fill="#111820" d="M227 52Q268 67 288 16L278 49 348 66 252 77Z"/>
 <path fill="url(#ldrv-knit)" opacity=".5" d="M217-15 545-35V105L236 72Z"/>
 <path fill="url(#ldrv-rubber)" d="M186-19Q212-36 236-22Q254 8 232 70L187 59Z"/>
 <path fill="url(#ldrv-shell)" d="M226-25L236-22Q254 8 232 70L218 67Q244 6 226-25"/>
 <path fill="#10151b" d="M181-19Q195 9 178 53L208 67Q231 18 211-27L193-31Z"/>
 <path fill="url(#ldrv-knit)" d="M181-19Q195 9 178 53L208 67Q231 18 211-27L193-31Z"/>
 <path fill="none" stroke="#82919e" stroke-width=".9" stroke-dasharray="2 3" d="M200-28Q220 9 196 62"/>`;

// Curled fingers. Each has an inset pad, a joint gusset and a stitched seam.
const finger=`<path fill="url(#ldrv-grip)" stroke="#0b1016" stroke-width="1.1" d="M-12 6C-13-3-10-9-1-9S12-6 12 3L13 27Q14 34 9 39C5 44-6 41-10 36Q-15 29-13 19Z"/>
 <path d="M-11 10Q1 14 11 9L11 24Q10 32 1 30L-10 28Z" fill="url(#ldrv-knit)" opacity=".75"/>
 <path d="M-11 9Q0 13 11 8M-10 27Q0 32 11 26" stroke="#0a1016" stroke-width="1.7"/>
 <path d="M-10 10Q0 14 10 9M-9 29Q0 33 9 28" stroke="#687582" stroke-width=".76"/>
 <path d="M-10 6Q1 9 10 4" stroke="#93a0ae" stroke-width=".8" stroke-dasharray="1.4 2.5"/>
 <path d="M-9 0Q-7-8 2-6" stroke="#8795a0" opacity=".65" stroke-width="1.2"/>`;
const thumb=`<path fill="#080d14" opacity=".54" d="M104-18Q106-29 127-29Q173-36 190-16L187 1Q165-11 140-5L116 1Q98-4 104-18"/>
 <path fill="url(#ldrv-fabric)" stroke="#10161b" stroke-width="1.3" d="M109-28Q115-36 131-35L155-38Q178-44 197-24L211-5Q219 5 210 17L199 28L183 4Q170-9 154-11L123-5Q110-1 104-11Q99-21 109-28Z"/>
 <path fill="url(#ldrv-knit)" opacity=".75" d="M133-33L156-37Q175-42 196-23L210-4Q218 6 201 24L184 2Q167-16 148-13L139-12Z"/>
 <path fill="url(#ldrv-rubber)" d="M109-28Q115-35 128-34Q140-30 133-10Q115-2 108-8Q97-17 109-28"/>
 <path stroke="#121820" stroke-width="2" d="M131-31Q139-23 134-11M148-35Q158-25 152-14"/>
 <path stroke="#97a5b0" stroke-dasharray="2 2" stroke-width="1" d="M127-31Q135-25 130-11M162-14Q178-10 194 9"/>
 <path stroke="#f5c421" stroke-width="2.5" d="M161-32L173-29 184-21"/>
 <path stroke="#edb422" stroke-width="1.4" d="M159-27L171-24 180-17"/>`;
const fingers=[[109,-2,1],[132,1,1.06],[155,5,1],[177,10,.88]].map(([x,y,k])=>
 '<g transform="translate('+x+' '+y+') rotate(-9) scale('+k+')">'+finger+'</g>').join('');
const shadow=`<path fill="#060708" opacity=".32" d="M0-1L68-5 77-17 92-14Q113-48 148-44L185-43 220-14 255-21 545-30V114L184 67Q139 65 100 39L90 22 74 21 68 9 0 1Z"/>`;

// x/y are CSS pixels in the stage, t is the time of this single fixing.
export function driverFrame(x,y,t,scale=1){
 if(t<=0||t>=1)return '';
 const drive=driverProgress(t),turn=drive*2;
 const pressure=ease(t,.24,.29)-ease(t,.44,.5)+ease(t,.51,.56)-ease(t,.715,.78);
 const wrist=2*(turn-ease(t,.46,.54)-.5);
 const lift=(1-clamp(t/.24))**3+clamp((t-.78)/.22)**2;
 const angle=37+lift*9+Math.sin(t*19)*lift*6+.75*wrist;
 const reach=fix(1-.035*pressure-.022*drive+.23*lift);
 const shift=fix(3-4*pressure),roll=fix(wrist*6);
 const size=300*scale;
 return `<svg aria-hidden="true" focusable="false" class="ldriver" viewBox="0 0 300 300"
 style="position:absolute;left:${fix(x)}px;top:${fix(y)}px;width:${size}px;height:${size}px;max-width:none;overflow:visible;pointer-events:none;fill:none;stroke:none;opacity:${fix(ease(t,0,.067)-ease(t,.93,1))}">
 ${defs}
 <g transform="rotate(${fix(angle)}) translate(${fix(420*lift)} ${fix(27*lift)}) scale(${reach})">
 <g transform="translate(${fix(17*lift)} ${fix(8+18*lift)})">${shadow}</g>
 <g transform="translate(${shift} ${roll})">${arm}${palm}</g>
 ${tool(drive)}
 <g transform="translate(${shift} ${roll})">${fingers}${thumb}</g>
 </g></svg>`;
}
