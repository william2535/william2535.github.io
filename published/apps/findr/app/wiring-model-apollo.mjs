// XP95 / Discovery, top mounting-base diagram. All dimensions share the
// original page space used by the pin locations and interactive traces.
export function paint({layer, solid, screw}) {
  const tau = Math.PI * 2;
  const rad = degrees => Math.PI * degrees / 180;
  for (const dx of [0, 208]) {
    const x = 375.5 + dx, y = 657.5;
    const round = (cx,cy,r) => {
      const p = new Path2D();
      p.arc(cx,cy,r,0,tau);
      return p;
    };
    const box = (a,b,w,h,r) => {
      const p = new Path2D();
      p.roundRect(x+a,y+b,w,h,r);
      return p;
    };
    const band = (inner,outer,a=0,b=360) => {
      const p = new Path2D();
      p.arc(x,y,outer,rad(a),rad(b));
      p.arc(x,y,inner,rad(b),rad(a),true);
      p.closePath();
      return p;
    };
    const shade = (ctx,path,colour,stroke,width=0.5) => {
      ctx.fillStyle = colour;
      ctx.fill(path);
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke(path);
      }
    };
    const brushed = (ctx,a,b,c,d,palette) => {
      const gradient = ctx.createLinearGradient(x+a,y+b,x+c,y+d);
      palette.forEach((col,i)=>gradient.addColorStop(i/(palette.length-1),col));
      return gradient;
    };
    const cream = ['#ffffff','#e8e9e6','#fafaf7','#bcc2c4'];
    const steel = ['#656b73','#e0e2e3','#7f8589','#fcfbf6','#7e8489','#c9cdd0','#616871'];
    const stamp = (ctx,label,xx,yy,size) => {
      ctx.font = '700 '+size+'px Arial, sans-serif';
      ctx.textBaseline='middle';
      ctx.textAlign='center';
      ctx.fillStyle='#fff';
      ctx.fillText(label,xx+.45,yy+.65);
      ctx.fillStyle='#4c5256';
      ctx.fillText(label,xx,yy);
    };

    // Open cable entry, slotted fixing ears and stepped moulding.
    const flange = band(55,90);
    solid(flange,0,7,'#e5e6e3','#93999c');
    layer(7,ctx=>{
      shade(ctx,flange,brushed(ctx,-63,-76,56,85,cream),'#b7bdc0');
      shade(ctx,band(55,56.5),'#fdfdfa');
      shade(ctx,band(87.5,89.5),'#8c9499');
      shade(ctx,band(73,76),'#acb2b4');
    });
    for (const s of [-1,1]) {
      const tab = box(s<0?-84:36,-11,48,22,10.8);
      solid(tab,0,9,'#eceeec','#979fa3');
      const groove = box(s<0?-80:41,-5.9,39,11.8,5.8);
      groove.addPath(round(x+s*76,y,8));
      layer(9,ctx=>{
        shade(ctx,tab,brushed(ctx,0,-11,0,11,cream),'#eef0ed');
        shade(ctx,groove,brushed(ctx,0,-8,0,8,['#737980','#32383e','#14191f','#3a4048']));
        shade(ctx,box(s<0?-78:42,-3,36,7.5,3.7),'#10151b');
        shade(ctx,round(x+s*76,y+.8,5.9),'#10151b');
      });
      for(const yOff of [-11.8,9.5]){
        solid(box(s<0?-87:45,yOff,42,2.3,1),7,14,'#f9faf6','#a4a9aa');
      }
    }
    // Shallow raised ledges for the embossed connection references.
    for (const [a,b] of [[192,251],[288,348],[21,66],[68,114],[136,166]]){
      const shelf = band(52,74,a,b);
      solid(shelf,5,10,'#ebece9','#a6abad');
      layer(10,ctx=>shade(ctx,shelf,brushed(ctx,-56,-60,60,54,cream),'#f8faf7'));
    }
    layer(10.2,ctx=>{
      stamp(ctx,'R+',x-42,y-48,12.5);
      stamp(ctx,'R−',x+52,y-32,12.5);
      stamp(ctx,'L1',x-58,y+26,12.5);
      stamp(ctx,'L2',x+37,y+51,12.5);
      stamp(ctx,'EARTH',x-7,y+65,8.4);
    });

    // Thermoplastic retainers separating the five nickel contact strips.
    for (const [a,b] of [[10,31],[73,78],[100,132],[188,207],[247,255],[286,312]]) {
      solid(band(74,87,a,b),7,13,'#ebeeeb','#90989c');
    }
    const strips = [
      [210,252,[[310,606],[340,582]],230,248],
      [317,350,[[444,609],[455,635]],335,319],
      [139,172,[[294,678],[305,704]],156,170],
      [36,72,[[438,714],[410,734]],54,38],
      [82,101,[[374,742]],98,null]
    ];
    for(const [a,b,pins,dimple,clip] of strips) {
      const metal = band(75,88.5,a,b);
      solid(metal,7,13.5,'#aab0b5','#586065');
      layer(13.5,ctx=>{
        const angle = rad((a+b)/2);
        const u = Math.cos(angle), v = Math.sin(angle);
        shade(ctx,metal,brushed(ctx,74*u,74*v,89*u,89*v,steel),'#777d80',.65);
        const cx=x+82*Math.cos(rad(dimple)),cy=y+82*Math.sin(rad(dimple));
        const g=ctx.createRadialGradient(cx-1.5,cy-1.5,.4,cx,cy,4.1);
        g.addColorStop(0,'#fcfcff');
        g.addColorStop(.52,'#989fa3');
        g.addColorStop(1,'#40454c');
        shade(ctx,round(cx,cy,3.6),g,'#54595c');
        for(const [px,py] of pins) {
          shade(ctx,round(px+dx,py,6.3),'#343a40');
        }
      });
      if(clip!=null) {
        const spring=band(71,84,clip-3.5,clip+3.5);
        solid(spring,13.5,16.5,'#dce1e3','#656b73');
        layer(16.5,ctx=>{
          const u=Math.cos(rad(clip)),v=Math.sin(rad(clip));
          shade(ctx,spring,brushed(ctx,71*u,71*v,84*u,84*v,steel),'#626a6d');
        });
      }
    }
    // Outer lip, locking rebates and address-card opening.
    for (const [a,b] of [[-74,34],[40,112],[122,235],[242,255]]) {
      solid(band(87.5,90,a,b),7,16,'#fbfcf9','#b0b6b9');
    }
    const card=box(-18.5,-106,37,93,1.7);
    solid(card,6,17,'#efeeea','#999e9f');
    layer(17,ctx=>{
      shade(ctx,card,brushed(ctx,-18,-50,19,-50,cream),'#a1a7ab');
      shade(ctx,box(-16,-104,32,13,1.3),'#fcfbf4','#b4b6b3');
      stamp(ctx,'11',x,y-97,9);
      shade(ctx,box(-15.5,-86,31,69,1.2),'#d6d8d5','#fafaf8',1.1);
      for(let i=0;i<7;i++){
        const cx=x+(i%2?7.8:-7.8),cy=y-71.5+7.7*i;
        shade(ctx,round(cx,cy,5.8),'#fafaf6');
        shade(ctx,round(cx,cy-.5,5.2),brushed(ctx,0,cy-y-5,0,cy-y+5,['#525960','#23282d','#40474b']),'#acb1af');
      }
    });
    for(const [,,pins] of strips) {
      for(const [px,py] of pins) screw(px+dx,py,20,5.4);
    }
  }
}
