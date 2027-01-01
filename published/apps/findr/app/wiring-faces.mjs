// Each crop and target starts in original page pixels. Never infer positions
// from the order of a list of terminals or from a similar-looking product.
import a from './wiring-faces-a.mjs';
import b from './wiring-faces-b.mjs';
import c from './wiring-faces-c.mjs';
import d from './wiring-faces-d.mjs';
const index={...a,...b,...c,...d};
const palette=['#fa5449','#169bf7','#00bd87','#e59400','#955bee','#ec4192','#04b9c6','#768b23'];

export function faceSpec(entry) {
  const page=index[entry.id];
  if(!page)return null;
  const {title,left,right,links}=page, single=!right;
  const faces=(single?[left]:[left,right]).map(([label,u,v,w,h],n)=>{
    const scale=Math.min((single?500:235)/w,246/h);
    const centre=single?0:n?145:-145;
    const width=w*scale,height=h*scale;
    return {label,u,v,w,h,scale,centre,width,height,x:centre-width/2,y:-height/2};
  });
  const minX=Math.max(0,Math.min(...faces.map(f=>f.u))-12);
  const minY=Math.max(0,Math.min(...faces.map(f=>f.v))-12);
  const maxX=Math.min(entry.imageWidth,Math.max(...faces.map(f=>f.u+f.w))+12);
  const maxY=Math.min(entry.imageHeight,Math.max(...faces.map(f=>f.v+f.h))+12);
  const sourcePoints=faces.map((_,s)=>links.map((row,i)=>({
    name:row[3*s],x:row[3*s+1],y:row[3*s+2],z:0,group:i
  })));
  const points=sourcePoints.map((bank,s)=>{
    const f=faces[s];
    return bank.map(p=>({...p,x:f.x+(p.x-f.u)*f.scale,y:f.y+(p.y-f.v)*f.scale,z:16}));
  });
  const used=new Set();
  const wires=links.map((row,i)=>{
    const preferred=row[8]||palette[i];
    const colour=used.has(preferred)?palette.find(c=>!used.has(c)):preferred;
    used.add(colour);
    return {name:row[6],why:row[7],ends:single?[i]:[i,i],colour};
  });
  function paint({layer,solid},photo){
    for(const {x,y,width,height,u,v,w,h} of faces) {
      const rim=new Path2D();
      rim.roundRect(x-7,y-7,width+14,height+14,7);
      solid(rim,-6,12,'#78898e','#253237');
      const plate=new Path2D();
      plate.roundRect(x-2,y-2,width+4,height+4,3);
      solid(plate,12,16,'#fff','#45565c');
      if(photo.naturalWidth)layer(16,g=>g.drawImage(photo,u,v,w,h,x,y,width,height));
    }
  }
  return {
    title,sourcePoints,single,paint,points,wires,labels:[[],[]],
    names:faces.map(f=>f.label),rect:[minX,minY,maxX-minX,maxY-minY],
    view:[0,0,570],close:faces.map(f=>[f.centre,0,Math.max(f.width+36,1.4*(f.height+28))]),
    note:single?'Find the marked features on the original illustration. Use the manual to check the whole circuit.':
      'Device faces use the original drawing. The coloured leads show which ends match in this example. Check the full drawing for routing, components and other connections.'
  };
}

