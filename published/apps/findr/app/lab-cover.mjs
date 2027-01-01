// Lift the whole faceplate clear of the cabinet before carrying it to the
// left. Reversing the same path seats it back on its original fixings.
const smooth=t=>{const s=Math.min(1,Math.max(0,t));return s*s*(3-2*s)};
export function placeLid(put,key,body,width,height,open=0){
 if(open>=1)return;
 const {x,y,z=0,scale=1}=body;
 if(open<=0)return put(key,x,y,z,scale);
 const lift=smooth(open/.34);
 const tip=smooth((open-.17)/.64);
 const travel=Math.max(0,(open-.24)/.76);
 // Pick up the right edge. Lift is always greater than the downward
 // displacement of the other edge, even on the widest cabinet.
 const tilt=tip*.46;
 const rise=lift*36+Math.sin(tilt)*(width*.51+8);
 const dx=48*Math.sin(tilt)-width*(.035*lift+.9*travel*travel+3.8*travel**5);
 const dy=height*(.027*lift-.16*tip);
 return put(key,x+dx*scale,y+dy*scale,z+rise*scale,scale,{angle:-tip*.105,tilt});
}

// Reversing midway picks up from the current position. A change of
// activity can seat the lid immediately, independently of circuit actions.
export function coverMotion(paint){
 let value=0,target=0,frame;
 return {
  get open(){return target===1},
  set(next,animate=false){
   cancelAnimationFrame(frame);
   const from=value,start=performance.now();
   target=Number(next);
   const duration=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?840*Math.abs(target-from):0;
   function tick(){
    const t=duration?Math.min(1,(performance.now()-start)/duration):1;
    value=from+(target-from)*t;
    if(t<1)frame=requestAnimationFrame(tick);
    paint(value);
   }
   tick();
  },
  dispose(){cancelAnimationFrame(frame)}
 };
}
