// Self-contained, synchronous export so the caller can download from the
// original tap. The browser handles shaping and fallback fonts for names.
const width=1485,height=1050; // A4 landscape, five drawing units per mm
const navy='#0b2136',ink='#132f44',slate='#415668',teal='#086761';
const gold='#ffcf19',mint='#94edd5',pale='#d8e3e7';
const sans='Arial, Helvetica, sans-serif',serif='Georgia, "Times New Roman", serif';
const clean=value=>String(value??'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();

function draw(c,{name,title,site,day,reference,practical=0,standards=[]}){
 const rect=(x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h);};
 const line=(points,colour,weight=2)=>{
  c.strokeStyle=colour;c.lineWidth=weight;c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
 };
 // Fit the complete text. Split long names and titles at the most balanced
 // word boundary before reducing the type size. Never truncate an identity.
 function text(value,x,y,size,span,colour=ink,weight=400,family=sans,wrap=false){
  const s=clean(value);
  if(!s)return;
  c.font=weight+' '+size+'px '+family;
  const length=t=>c.measureText(t).width;
  let max=length(s),lines=[s];
  if(wrap&&max>span*1.25){
   for(let i=s.indexOf(' ');i>=0;i=s.indexOf(' ',i+1)){
    const pair=[s.slice(0,i),s.slice(i+1)],wide=Math.max(...pair.map(length));
    if(wide<max*.99){lines=pair;max=wide;}
   }
  }
  size=Math.min(size,Math.max(18,Math.floor(size*span/Math.max(max,1))));
  // Give two-line names extra room for accents and below-baseline marks.
  if(lines.length===2)size=Math.min(size,family===serif?50:38);
  c.fillStyle=colour;c.font=weight+' '+size+'px '+family;
  lines.forEach((str,i)=>c.fillText(str,x,y+(i-(lines.length-1)/2)*size*1.1,span));
 }
 c.textBaseline='middle';c.textAlign='left';c.lineJoin='round';
 rect(0,0,width,height,'#fff');
 c.strokeStyle=pale;c.lineWidth=2;c.strokeRect(38,38,1409,974);
 rect(38,38,1000,8,gold);

 // FINDR open book and magnifier, drawn locally even on a cold offline load.
 c.save();c.translate(95,90);c.scale(.4,.4);
 c.beginPath();
 if(c.roundRect)c.roundRect(0,0,192,192,38);else c.rect(0,0,192,192);
 c.fillStyle=gold;c.fill();
 c.beginPath();c.moveTo(22,34);c.lineTo(93,61);c.lineTo(93,94);
 c.lineTo(86,108);c.lineTo(86,160);c.quadraticCurveTo(56,141,22,145);c.closePath();
 c.moveTo(100,61);c.lineTo(171,34);c.lineTo(171,145);
 c.quadraticCurveTo(129,142,93,165);c.lineTo(93,109);c.lineTo(100,95);c.closePath();
 c.fillStyle=navy;c.fill();
 for(const y of [77,98,119])line([[37,y],[78,y+4]],gold,10);
 c.beginPath();c.arc(133,96,21,0,Math.PI*2);c.lineWidth=11;c.stroke();
 line([[146,111],[162,134]],gold,11);c.restore();
 text('findr',187,129,62,175,navy,700);
 rect(352,102,2,52,pale);
 text('A C A D E M Y',382,130,22,285,teal,700);
 text('Certificate of completion',94,245,66,876,navy,700);
 rect(96,298,81,6,gold);
 text('Presented to',96,351,24,820,slate);
 text(name,94,437,69,870,navy,700,serif,true);
 text('for completing the self-study course',96,529,24,870,slate);
 text(title,94,596,43,872,teal,700,sans,true);
 text(practical?practical+' guided lessons and a simulated CCTV network setup':'Four guided stages including a simulated handover',96,660,23,870,ink);
 rect(96,705,869,2,pale);
 text(practical?'COURSE REFERENCES':'STANDARDS REFERENCED',96,747,18,850,slate,700);
 const refs=[...new Set(standards.map(clean).filter(Boolean))].slice(0,6);
 refs.forEach((value,i)=>{
  const cols=refs.length>3?2:1,rows=Math.ceil(refs.length/cols);
  const x=96+Math.floor(i/rows)*446,y=788+(i%rows)*34;
  rect(x,y-5,9,9,'#deaa05');
  text(value,x+23,y,21,cols===1?830:404,ink,700);
 });

 // The result panel is part of the page, with no external endorsement marks.
 rect(1026,38,421,858,navy);
 c.save();c.beginPath();c.rect(1026,38,421,858);c.clip();
 for(let i=0;i<15;i++){
  const y=26+i*12;
  line([[1000,y-39],[1236,y+42],[1471,y-39]],'#183b4c',2);
 }
 c.restore();
 c.textAlign='center';
 const centre=1236;
 c.beginPath();c.arc(centre,185,63,0,Math.PI*2);c.fillStyle=gold;c.fill();
 c.lineCap='round';line([[1208,185],[1229,205],[1266,163]],navy,12);
 text('5 / 5',centre,337,99,335,'#fff',700);
 text('Independent knowledge check',centre,411,23,349,mint,700);
 rect(1084,464,305,2,'#376071');
 for(const [label,value,y] of [['SIMULATED SITE',site,523],['COMPLETED ON',day,650],['RECORD REFERENCE',reference,776]]){
  text(label,centre,y,17,332,mint,700);
  text(value,centre,y+43,25,363,'#fff',700);
 }
 c.textAlign='left';
 rect(38,896,1409,116,'#eef5f5');
 rect(38,896,10,116,teal);
 text('FINDR recorded this self-study result on this device. Identity has not been independently verified.',96,934,20,1295,ink,700);
 text('This certificate does not confer accreditation, professional competence or authority to sign off a system.',96,974,20,1295,slate);
}

// PDF syntax is fixed ASCII. Keep the binary JPEG separate so offsets refer
// to bytes and learner-entered text never becomes executable PDF content.
function imagePDF(jpeg,w,h){
 const page='841.89 595.28';
 const paint='q\n841.89 0 0 595.28 0 0 cm\n/PageImage Do\nQ\n';
 const parts=[],offsets=[0];
 let length=0;
 const add=value=>{parts.push(value);length+=value.length;};
 function object(value,stream){
  offsets.push(length);add((offsets.length-1)+' 0 obj\n'+value+'\n');
  if(stream){add('stream\n');add(stream);add('\nendstream\n');}
  add('endobj\n');
 }
 add('%PDF-1.4\n%');add(new Uint8Array([226,227,207,211,10]));
 object('<< /Type /Catalog /Pages 2 0 R >>');
 object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+page+'] /Resources << /XObject << /PageImage 4 0 R >> >> /Contents 5 0 R >>');
 object('<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>',jpeg);
 object('<< /Length '+paint.length+' >>',paint);
 const xref=length;
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(const offset of offsets.slice(1))add(String(offset).padStart(10,'0')+' 00000 n \n');
 add('trailer\n<< /Root 1 0 R /Size '+offsets.length+' >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'});
}

export function certificatePDF(details){
 const canvas=document.createElement('canvas');
 try{
  canvas.width=width*2;canvas.height=height*2;
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)throw Error('The certificate needs a drawing surface.');
  c.scale(2,2);draw(c,details);
  const data=canvas.toDataURL('image/jpeg',.96);
  if(!data.startsWith('data:image/jpeg;base64,'))throw Error('Could not render the certificate.');
  const raw=atob(data.slice(data.indexOf(',')+1)),jpeg=new Uint8Array(raw.length);
  for(let i=0;i<jpeg.length;i++)jpeg[i]=raw.charCodeAt(i);
  return imagePDF(jpeg,canvas.width,canvas.height);
 }finally{
  canvas.width=canvas.height=0;
 }
}
