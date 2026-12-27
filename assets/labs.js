/* Five original simulations. All displayed input data are generated locally. */
(function (root) {
  const C=root.GeoCalc;
  const specs=[
    {id:'terrain',skill:'contours',title:['Contours & terrain','等高线与地形'],
      desc:['Change the shape of a synthetic hill and measure its slope.','调整模拟山丘，观察等高线并测量坡度。'],
      help:['Contours connect equal elevations. The dotted transect measures a horizontal distance from the hilltop.','等高线连接相同高程。虚线剖面从山顶起量取水平距离。'],
      fields:[['height','Relief','相对高差',60,320,10,180,' m'],['interval','Contour interval','等高距',10,60,5,30,' m'],['run','Horizontal run','水平距离',60,400,10,230,' m']]},
    {id:'projection',skill:'projection',title:['Projections & distance','投影与空间距离'],
      desc:['Move two points on a global graticule. Great-circle distance stays the same when you switch the drawing projection.','移动经纬网中的两个点。切换绘图投影不会改变大圆距离。'],
      help:['Angles use degrees. A spherical Earth is assumed for distance; Mercator display is clipped at 85° latitude.','角度单位为度。距离按球形地球计算；墨卡托显示裁至纬度 85°。'],
      fields:[['mode','Projection','地图投影','plate','mercator'],
        ['latA','Latitude A','A 点纬度',-85,85,1,20,'°'],['lonA','Longitude A','A 点经度',-180,180,1,-55,'°'],
        ['latB','Latitude B','B 点纬度',-85,85,1,57,'°'],['lonB','Longitude B','B 点经度',-180,180,1,54,'°']]},
    {id:'ndvi',skill:'ndvi',title:['NDVI satellite pixels','NDVI 遥感像元'],
      desc:['Adjust the near-infrared and red reflectance of a sample pixel in a simulated scene.','调整模拟场景中样本像元的近红外与红光反射率。'],
      help:['Pick a pixel on the grid to explore its inputs, or use the keyboard-accessible controls to change the selected pixel. Its neighbors are generated synthetically.','点击网格切换像元，或用支持键盘操作的滑块调整当前像元。周围像元为模拟数据。'],
      fields:[['nir','Near infrared reflectance','近红外反射率',0,1,.01,.54,''],['red','Red reflectance','红光反射率',0,1,.01,.20,'']]},
    {id:'photo',skill:'scale',title:['Aerial photo scale','航摄像片比例尺'],
      desc:['Change flight height and focal length to compare image and ground measurements.','调整航高和焦距，对比像片与地面量测。'],
      help:['The idealized vertical camera looks straight down at level terrain. The diagram is schematic.','理想相机垂直对准平坦地面，图形为示意。'],
      fields:[['focal','Focal length','焦距',35,240,1,150,' mm'],['altitude','Height above ground','距地高度',300,3600,10,1500,' m'],['image','Image length','像片距离',5,80,1,30,' mm']]},
    {id:'climate',skill:'climograph',title:['Climate graphs','气温降水图'],
      desc:['Explore monthly temperature and precipitation in an illustrative climate series.','观察示例气候序列中的月气温和月降水。'],
      help:['The line shows mean monthly temperature and bars show precipitation totals. The controls apply uniform scenario changes to a synthetic series.','折线为月均温，柱形为月降水量。滑块对模拟序列施加统一的情景变化。'],
      fields:[['warming','Temperature offset','气温变化',-8,8,1,0,' °C'],['rain','Precipitation multiplier','降水倍数',.25,2,.05,1,'×']]}
  ];
  function defaults(spec) {
    const state=Object.fromEntries(spec.fields.map(f=>[f[0],typeof f[3]==='string'?f[3]:f[6]]));
    return spec.id==='ndvi'?{...state,px:11,py:6}:state;
  }
  function rgb(a,b,t) {return 'rgb('+a.map((n,i)=>Math.round(n+(b[i]-n)*t)).join(',')+')';}
  function line(ctx,x1,y1,x2,y2,color,width=1) {
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  }
  function label(ctx,s,x,y,color='#263b53',size=16) {
    ctx.fillStyle=color;ctx.font='600 '+size+'px Segoe UI, Microsoft YaHei, sans-serif';ctx.fillText(s,x,y);
  }
  function grid(ctx,w,h,step=28,color='#dce6e7') {
    for(let x=0;x<w;x+=step)line(ctx,x,0,x,h,color);
    for(let y=0;y<h;y+=step)line(ctx,0,y,w,y,color);
  }
  const format=(n,places=0)=>n.toLocaleString('en',{maximumFractionDigits:places,minimumFractionDigits:places});
  const tr=(lang,en,zh)=>lang==='zh'?zh:en;
  function hero(canvas) {
    if(!canvas)return;
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    grid(ctx,w,h,28,'#7eb2cb20');
    const peaks=[[.76,.41,58,.23,.18,-.34],[.45,.82,40,.27,.16,.40],[1.02,.93,30,.18,.19,-.4],[.47,-.16,31,.20,.14,.2]];
    peaks.forEach(([cx,cy,count,dx,dy,tilt],j)=>{
      for(let k=1;k<=count;k++){
        const r=k/26;
        ctx.beginPath();
        for(let n=0;n<=160;n++){
          const t=n/160*Math.PI*2, twist=1+.12*Math.sin(3*t+.1*k+j)+.08*Math.cos(5*t-.09*k)+.025*Math.sin(11*t+j);
          const a=w*dx*r*twist*Math.cos(t),b=h*dy*r*twist*Math.sin(t);
          const x=w*cx+a*Math.cos(tilt)-b*Math.sin(tilt),y=h*cy+a*Math.sin(tilt)+b*Math.cos(tilt);
          if(n===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        ctx.strokeStyle=k%7===0?'#9ee7cb8c':k%2?'#85cce348':'#c0e6db47';
        ctx.lineWidth=k%7===0?1.15:.62;ctx.stroke();
      }
    });
    const x=w*.76,y=h*.41;
    ctx.fillStyle='#c2f7df';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();
    line(ctx,x+8,y-1,x+54,y-21,'#bcebd1b0');line(ctx,x+54,y-21,x+93,y-21,'#bcebd1b0');
    label(ctx,'N',w-53,39,'#b9f2df',11);
    line(ctx,w-49,69,w-49,45,'#b5e6d7',1.2);
    line(ctx,w-49,45,w-52,53,'#b5e6d7');line(ctx,w-49,45,w-46,53,'#b5e6d7');
    line(ctx,w-158,h-38,w-40,h-38,'#b5e6d790');line(ctx,w-158,h-43,w-158,h-33,'#b5e6d790');
    line(ctx,w-99,h-43,w-99,h-33,'#b5e6d790');line(ctx,w-40,h-43,w-40,h-33,'#b5e6d790');
  }
  function terrain(ctx,w,h,s,lang) {
    const cols=110,rows=66;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++) {
      const p=(C.terrain(x/cols,y/rows,s.height)-100)/s.height;
      ctx.fillStyle=p<.53?rgb([225,244,235],[98,171,151],p/.53):rgb([98,171,151],[246,234,175],(p-.53)/.47);
      ctx.fillRect(x*w/cols,y*h/rows,w/cols+1,h/rows+1);
    }
    for(let z=100+s.interval;z<100+s.height;z+=s.interval){
      const d=Math.sqrt(-Math.log((z-100)/s.height)/1.6);
      ctx.beginPath();ctx.ellipse(w*.54,h*.48,d*w*.36,d*h*.29,0,0,Math.PI*2);
      ctx.lineWidth=z%50===0?2:1.1;ctx.strokeStyle='#244e58bd';ctx.stroke();
      label(ctx,z+' m',w*.54+6,h*.48-d*h*.29-3,'#1e414e',12);
    }
    const y=h*.48,x=w*.54,end=x-s.run/1000*w;
    ctx.setLineDash([6,4]);line(ctx,x,y,end,y,'#235487',2.3);ctx.setLineDash([]);
    for(const a of [x,end]){
      ctx.beginPath();ctx.arc(a,y,5,0,7);ctx.fillStyle='#293b84';ctx.fill();
      ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
    }
    label(ctx,tr(lang,'TRANSECT','剖面线'),end+4,y+23,'#243b76',13);
    const {rise,grade}=C.terrainSlope(s.height,s.run);
    return [[tr(lang,'Peak elevation','山顶高程'),format(100+s.height)+' m'],[tr(lang,'Transect rise','剖面高差'),format(rise,1)+' m'],[tr(lang,'Mean grade','平均坡度'),format(grade,1)+'%']];
  }
  function map(ctx,w,h,s,lang) {
    ctx.fillStyle='#e9f4f3';ctx.fillRect(0,0,w,h);
    const pad=26,maxY=C.projection(85,0,s.mode).y;
    const plot=(lat,lon)=>{
      const p=C.projection(lat,lon,s.mode);
      return [pad+(w-2*pad)*(.5+lon/360),h/2-(h/2-pad)*(p.y/maxY)];
    };
    for(let lon=-180;lon<=180;lon+=30){
      const p=plot(-85,lon),q=plot(85,lon);line(ctx,...p,...q,lon===0?'#6b9aab':'#abc7d1');
    }
    for(let lat=-75;lat<=75;lat+=15){
      const p=plot(lat,-180),q=plot(lat,180);line(ctx,...p,...q,lat===0?'#6b9aab':'#abc7d1');
      if(lat%30===0) label(ctx,lat+'°',3,p[1]+4,'#416279',10);
    }
    for(let lon=-150;lon<=150;lon+=30)label(ctx,lon+'°',plot(0,lon)[0]-8,h-7,'#416279',10);
    const vec=(lat,lon)=>{
      const p=lat*C.RAD,l=lon*C.RAD;return [Math.cos(p)*Math.cos(l),Math.cos(p)*Math.sin(l),Math.sin(p)];
    };
    const a=vec(s.latA,s.lonA),b=vec(s.latB,s.lonB);
    const distance=C.haversine(s.latA,s.lonA,s.latB,s.lonB);
    const omega=distance/C.R;
    let prev=null;
    if (omega>1e-8 && Math.abs(Math.PI-omega)>1e-7) {
      for(let i=0;i<=90;i++){
        const t=i/90,u=Math.sin((1-t)*omega)/Math.sin(omega),v=Math.sin(t*omega)/Math.sin(omega);
        const [x,y,z]=a.map((n,j)=>u*n+v*b[j]);
        const lat=Math.atan2(z,Math.hypot(x,y))/C.RAD,lon=Math.atan2(y,x)/C.RAD;
        const point=plot(Math.max(-85,Math.min(85,lat)),lon);
        if(prev&&Math.abs(point[0]-prev[0])<w/2)line(ctx,...prev,...point,'#3c4aa0',3);
        prev=point;
      }
    }
    for(const [lat,lon,name,color] of [[s.latA,s.lonA,'A','#344da7'],[s.latB,s.lonB,'B','#008272']]){
      const [x,y]=plot(lat,lon);
      ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();
      label(ctx,name,x> w-51?x-21:x+12,y+(y<35?21:-8),color,15);
    }
    const point=C.projection(s.latB,s.lonB,s.mode);
    return [[tr(lang,'Great-circle distance','大圆距离'),format(distance,1)+' km'],[tr(lang,'Projected y at B','B 点投影纵坐标'),format(point.y/1000,1)+' km'],
      [tr(lang,'Mercator local scale at B','B 点墨卡托线尺度因子'),point.factor===null?'—':format(point.factor,2)+'×']];
  }
  function pixelValues(x,y) {
    const ridge=Math.sin(x*.34+y*.46)+.70*Math.cos(x*.46-y*.66);
    const river=Math.exp(-((y-4.1-2.6*Math.sin(x*.18))**2)/2);
    return {nir:Math.max(.05,Math.min(.89,.48+.17*ridge-.36*river)),red:Math.max(.04,Math.min(.67,.22-.035*ridge+.06*river))};
  }
  function pixels(ctx,w,h,s,lang) {
    const cols=24,rows=13;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const val=x===s.px&&y===s.py?s:pixelValues(x,y);
      const n=C.ndvi(val.nir,val.red);
      const color=n===null?'#a9acba':n<0?rgb([45,95,153],[163,184,170],n+1):
        n<.45?rgb([221,205,156],[127,179,128],n/.45):rgb([127,179,128],[11,103,79],(n-.45)/.55);
      ctx.fillStyle=color;ctx.fillRect(x*w/cols,y*h/rows,w/cols+.6,h/rows+.6);
      ctx.strokeStyle='#f3fffb24';ctx.lineWidth=1;ctx.strokeRect(x*w/cols,y*h/rows,w/cols,h/rows);
    }
    ctx.lineWidth=4;ctx.strokeStyle='#15214c';ctx.strokeRect(s.px*w/cols,s.py*h/rows,w/cols,h/rows);
    ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.strokeRect(s.px*w/cols+3,s.py*h/rows+3,w/cols-6,h/rows-6);
    const n=C.ndvi(s.nir,s.red);
    return [[tr(lang,'Selected pixel','选中像元'),(s.px+1)+', '+(s.py+1)],[tr(lang,'NDVI','NDVI'),n===null?tr(lang,'Undefined','未定义'):format(n,3)],
      [tr(lang,'Band difference','波段差值'),format(s.nir-s.red,2)]];
  }
  function photo(ctx,w,h,s,lang) {
    ctx.fillStyle='#eaf4f4';ctx.fillRect(0,0,w,h);grid(ctx,w,h,24);
    const cx=w/2,top=56,ground=h-42;
    const photoLine=top+25+(s.focal-35)*.2;
    const half=Math.min(w*.36,55+s.altitude/18+s.image*.4);
    const inner=half*(photoLine-top)/(ground-top);
    ctx.fillStyle='#c4e3dd';ctx.beginPath();ctx.moveTo(cx,top);ctx.lineTo(cx-half,ground);ctx.lineTo(cx+half,ground);ctx.fill();
    line(ctx,cx,top,cx-half,ground,'#398377',2);line(ctx,cx,top,cx+half,ground,'#398377',2);
    line(ctx,42,ground,w-42,ground,'#426e70',2);
    line(ctx,cx-inner,photoLine,cx+inner,photoLine,'#3c489b',4);
    line(ctx,cx-half,ground,cx+half,ground,'#243987',5);
    ctx.fillStyle='#26376b';ctx.fillRect(cx-17,top-19,34,16);ctx.fillRect(cx-8,top-3,16,6);
    label(ctx,tr(lang,'Camera','相机'),cx+28,top-8);
    label(ctx,tr(lang,'Image plane','像片平面'),cx+inner+15,photoLine+4);
    label(ctx,tr(lang,'Ground footprint','地面范围'),Math.max(37,cx-half),ground+26);
    const p=C.photo(s.focal,s.altitude,s.image);
    return [[tr(lang,'Photo scale','像片比例尺'),'1 : '+format(p.denominator)],[tr(lang,'Ground distance','地面距离'),format(p.groundMeters,1)+' m']];
  }
  function climate(ctx,w,h,s,lang) {
    const data=C.climate(s.warming,s.rain),pad=41;
    const night='#3e448f',bar='#6db7be',span=w-2*pad,bot=h-pad,top=28;
    ctx.fillStyle='#f0f5fa';ctx.fillRect(0,0,w,h);
    const yRain=n=>bot-(bot-top)*n/250,yTemp=n=>bot-(bot-top)*(n+10)/50;
    for(let k=0;k<=5;k++){const y=bot-(bot-top)*k/5;line(ctx,pad,y,w-pad,y,'#d2deef');label(ctx,k*50,8,y+4,'#246272',12);label(ctx,-10+k*10,w-34,y+4,night,12);}
    label(ctx,'mm',8,19,'#246272',12);label(ctx,'°C',w-34,19,night,12);
    const x=i=>pad+span*(i+.5)/12;
    data.rain.forEach((value,i)=>{
      ctx.fillStyle=bar;ctx.fillRect(x(i)-span/38,yRain(value),span/19,bot-yRain(value));
      label(ctx,lang==='zh'?(i+1)+'月':'JFMAMJJASOND'[i],x(i)-7,bot+21,'#35496a',12);
    });
    data.temp.forEach((value,i)=>{
      if(i)line(ctx,x(i-1),yTemp(data.temp[i-1]),x(i),yTemp(value),night,3);
      ctx.fillStyle=night;ctx.beginPath();ctx.arc(x(i),yTemp(value),3,0,7);ctx.fill();
    });
    return [[tr(lang,'Annual precipitation','年降水量'),format(data.total)+' mm'],[tr(lang,'Temperature range','气温年较差'),format(data.range)+' °C']];
  }
  const painters={terrain,projection:map,ndvi:pixels,photo,climate};
  function draw(canvas,id,state,lang) {
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    return painters[id](ctx,canvas.width,canvas.height,state,lang);
  }
  root.GeoLabs={specs,defaults,draw,hero,pixelValues};
})(globalThis);
