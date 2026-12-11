/* Bộ vẽ pixel thống nhất cho nhà, cây, xe, vật nuôi và nội thất.
   Quy tắc chung: viền tối 1 px, mỗi vật liệu một màu nền + một sáng + một tối,
   ánh sáng từ trên bên trái, nhìn từ trên xuống chếch 3/4 như bản đồ thị trấn pixel. */
const kitInk='#3a2c3a';
const kitColors={
  wall:'#fbefd5',wallShade:'#e3c9a2',wood:'#c08552',woodDark:'#7d4e32',woodLight:'#e0a970',
  glass:'#8fd3e8',glassLight:'#e2f7fb',door:'#9b6440',stone:'#b9b2a8',stoneDark:'#8c857f',stoneLight:'#ddd8cf',
  leaf:'#6dbb5a',leafDark:'#4a8f45',leafLight:'#a6dc78',blossom:'#f3a6c4',blossomDark:'#d377a0',blossomLight:'#ffd6e6',
  teal:'#5fb99a',tealDark:'#3f8c78',tealLight:'#9fe0bf',pine:'#4f9a6a',pineDark:'#356f50',pineLight:'#86c98a',
  trunk:'#8a5a3c',trunkDark:'#5e3b29',red:'#e0645a',redDark:'#b0443f',white:'#fffaf0',yellow:'#f5c84c',yellowDark:'#c99a2e',
  blue:'#6ea9e0',blueDark:'#4a7cb3',green:'#7cc36a',greenDark:'#4f9150'
};
function kitPainter(ctx){
  const r=(x,y,w,h,c)=>{if(w<=0||h<=0)return;ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  /* Khối có viền: vẽ viền mở rộng trước rồi tô màu. */
  const box=(x,y,w,h,c)=>{r(x-1,y-1,w+2,h+2,kitInk);r(x,y,w,h,c);};
  const disc=(cx,cy,radius,c)=>{
    for(let dy=-radius;dy<=radius;dy++){
      const half=Math.floor(Math.sqrt(radius*radius-dy*dy)+.35);
      r(cx-half,cy+dy,half*2+1,1,c);
    }
  };
  return {r,box,disc};
}
const lighten=(c,a=.3)=>artMix(c,'#fffaf0',a);
const darken=(c,a=.25)=>artMix(c,kitInk,a);

/* ---------- Cây ---------- */
function kitTree(ctx,cx,base,kind,width,height){
  const {r,disc}=kitPainter(ctx);
  cx=Math.round(cx);base=Math.round(base);
  r(cx-9,base-2,18,3,'#3a2c3a26');
  if(kind==='spruce'){
    const tiers=[[9,base-10],[7,base-18],[5,base-25],[3,base-30]];
    r(cx-2,base-9,4,8,kitInk);r(cx-1,base-9,2,7,kitColors.trunk);
    for(const [half,y] of tiers){
      for(let i=0;i<8;i++){const w=Math.max(1,half-Math.floor((7-i)*half/8));r(cx-w-1,y-8+i,w*2+3,1,kitInk);}
    }
    for(const [half,y] of tiers){
      for(let i=0;i<7;i++){const w=Math.max(0,half-Math.floor((7-i)*half/8));r(cx-w,y-7+i,w*2+1,1,kitColors.pine);}
      r(cx-half+1,y-1,half*2-1,1,kitColors.pineDark);r(cx-2,y-6,2,2,kitColors.pineLight);
    }
    return true;
  }
  const palette=kind==='blossom'?[kitColors.blossom,kitColors.blossomDark,kitColors.blossomLight]
    :kind==='willow'?[kitColors.teal,kitColors.tealDark,kitColors.tealLight]
    :[kitColors.leaf,kitColors.leafDark,kitColors.leafLight];
  const radius=Math.max(8,Math.min(13,Math.round((width??40)/3.4)));
  const cy=base-radius-8;
  r(cx-3,cy+radius-2,6,11,kitInk);r(cx-2,cy+radius-2,4,10,kitColors.trunk);r(cx+1,cy+radius-1,1,9,kitColors.trunkDark);
  disc(cx,cy,radius+1,kitInk);disc(cx-radius/2,cy+2,radius/2+2,kitInk);disc(cx+radius/2,cy+2,radius/2+2,kitInk);
  disc(cx,cy,radius,palette[0]);disc(cx-radius/2,cy+2,radius/2+1,palette[0]);disc(cx+radius/2,cy+2,radius/2+1,palette[0]);
  for(let dx=-radius;dx<=radius;dx++){const h=Math.floor(Math.sqrt(radius*radius-dx*dx));r(cx+dx,cy+h-2,1,3,palette[1]);}
  disc(cx-3,cy-4,Math.max(2,radius/2-1),palette[2]);
  if(kind==='blossom')for(const [dx,dy] of [[-6,1],[5,-3],[2,5],[-2,-7],[7,3]])r(cx+dx,cy+dy,2,2,kitColors.white);
  if(kind==='willow')for(let dx=-radius+2;dx<radius-1;dx+=3)r(cx+dx,cy+2,1,radius-1,palette[1]);
  if(kind==='oak')for(const [dx,dy] of [[-5,2],[4,-2],[1,6]])r(cx+dx,cy+dy,2,1,palette[1]);
  return true;
}

/* ---------- Nhà ---------- */
const kitBuildings={
  cottage:{roof:'#e0736a',sign:'#f5c84c',name:'home'},
  warehouse:{roof:'#8a7fc8',sign:'#c08552',name:'crate',wide:true},
  vocabulary:{roof:'#5fb99a',sign:'#f2f0ea',name:'book'},
  conversation:{roof:'#ef8fb4',sign:'#f2f0ea',name:'chat'},
  marketing:{roof:'#f09a5c',sign:'#f2f0ea',name:'chart'},
  accounting:{roof:'#8f8cc6',sign:'#f2f0ea',name:'coin'},
  school:{roof:'#5f7fc8',sign:'#f5c84c',name:'bell',big:true},
  clinic:{roof:'#6cc0a0',sign:'#ffffff',name:'cross',big:true,wall:'#ffffff'},
  barn:{roof:'#c9544b',sign:'#fffaf0',name:'barn',wall:'#d9675c'}
};
function kitHouse(ctx,cx,base,width,height,spec){
  const {r,box}=kitPainter(ctx);
  const w=Math.round(Math.min(width-6,spec.big?66:spec.wide?62:54));
  const x=Math.round(cx-w/2);
  const wallH=Math.round(height*.42),roofH=Math.round(height*.5);
  const wallY=base-wallH-2,roofY=wallY-roofH+6;
  const roof=spec.roof,roofDark=darken(roof,.28),roofLight=lighten(roof,.35);
  const wall=spec.wall??kitColors.wall;
  r(x-3,base-3,w+6,4,'#3a2c3a22');
  // Tường mặt trước.
  box(x+3,wallY,w-6,wallH,wall);
  r(x+3,wallY,w-6,2,darken(wall,.12));
  r(x+w-6,wallY+2,3,wallH-2,darken(wall,.1));
  r(x+3,base-4,w-6,2,kitColors.stoneDark);
  // Mái: các hàng ngói thu dần lên trên, có mái hiên nhô ra.
  for(let i=0;i<roofH;i++){
    const inset=Math.floor(i*.55);
    const rowY=wallY+2-i;
    r(x-2+inset,rowY-1,w+4-inset*2,1,kitInk);
  }
  for(let i=0;i<roofH-1;i++){
    const inset=Math.floor(i*.55);
    const rowY=wallY+1-i;
    r(x-1+inset,rowY,w+2-inset*2,1,i%4===0?roofDark:roof);
    r(x-1+inset,rowY,2,1,roofLight);
  }
  const ridgeInset=Math.floor((roofH-1)*.55);
  r(x-1+ridgeInset,wallY+2-roofH,w+2-ridgeInset*2,1,roofLight);
  r(x-3,wallY+1,w+6,2,kitInk);r(x-2,wallY+1,w+4,1,roofDark);
  // Ống khói.
  if(!spec.big&&spec.name!=='barn'){
    const chX=x+w-14,chY=wallY-roofH+4;
    box(chX,chY,5,7,kitColors.stone);r(chX,chY,5,1,kitColors.stoneLight);
  }
  // Cửa ra vào.
  const doorW=spec.name==='barn'?18:10,doorH=Math.min(15,wallH-4);
  const doorX=Math.round(cx-doorW/2),doorY=base-doorH-2;
  box(doorX,doorY,doorW,doorH,spec.name==='barn'?kitColors.white:kitColors.door);
  if(spec.name==='barn'){
    r(doorX+1,doorY+1,doorW-2,doorH-2,kitColors.redDark);
    for(let i=0;i<doorH-2;i++){r(doorX+1+Math.floor(i*(doorW-3)/(doorH-3)),doorY+1+i,1,1,kitColors.white);r(doorX+doorW-2-Math.floor(i*(doorW-3)/(doorH-3)),doorY+1+i,1,1,kitColors.white);}
  }else{
    r(doorX+1,doorY+1,doorW-2,2,darken(kitColors.door,.2));r(doorX+doorW-3,doorY+doorH/2,1,1,kitColors.yellow);
    r(doorX+2,doorY+3,doorW-4,1,lighten(kitColors.door,.2));
  }
  // Cửa sổ hai bên.
  if(spec.name!=='barn'){
    for(const wx of [x+8,x+w-17]){
      box(wx,wallY+4,9,8,kitColors.glass);
      r(wx,wallY+4,9,1,kitColors.glassLight);r(wx+4,wallY+4,1,8,kitColors.white);r(wx,wallY+8,9,1,kitColors.white);
      r(wx+1,wallY+5,2,2,kitColors.glassLight);
      r(wx-1,wallY+13,11,2,kitColors.woodDark);r(wx,wallY+12,9,1,kitColors.green);
      r(wx+1,wallY+11,2,1,kitColors.red);r(wx+5,wallY+11,2,1,kitColors.yellow);
    }
  }else{
    box(x+8,wallY+4,7,6,kitColors.white);box(x+w-15,wallY+4,7,6,kitColors.white);
  }
  // Biển hiệu trên cửa.
  const signW=spec.big?22:16;
  box(Math.round(cx-signW/2),doorY-6,signW,5,spec.sign);
  kitSignIcon(r,spec.name,Math.round(cx),doorY-4,spec.roof);
  if(spec.name==='school'){
    box(Math.round(cx)-3,wallY-roofH-2,6,6,kitColors.white);r(Math.round(cx)-1,wallY-roofH,2,2,kitInk);
    r(x+w-4,wallY-roofH-8,1,12,kitInk);box(x+w-3,wallY-roofH-8,6,4,kitColors.red);
  }
  if(spec.name==='clinic'){
    box(Math.round(cx)-4,wallY-roofH+1,8,8,kitColors.white);
    r(Math.round(cx)-1,wallY-roofH+2,2,6,kitColors.red);r(Math.round(cx)-3,wallY-roofH+4,6,2,kitColors.red);
  }
  // Bậc thềm và chậu hoa.
  r(doorX-2,base-2,doorW+4,2,kitColors.stoneLight);
  for(const px of [x+3,x+w-8]){box(px,base-6,5,4,kitColors.woodDark);r(px+1,base-8,3,2,kitColors.green);r(px+2,base-9,1,1,kitColors.blossom);}
  return true;
}
function kitSignIcon(r,name,cx,cy,color){
  const c=darken(color,.2);
  if(name==='book'){r(cx-3,cy-1,3,3,c);r(cx+1,cy-1,3,3,c);}
  else if(name==='chat'){r(cx-3,cy-1,6,2,c);r(cx-2,cy+1,1,1,c);}
  else if(name==='chart'){r(cx-3,cy+1,1,1,c);r(cx-1,cy,1,2,c);r(cx+1,cy-1,1,3,c);}
  else if(name==='coin'){r(cx-1,cy-1,3,3,'#c99a2e');}
  else if(name==='crate'){r(cx-2,cy-1,5,3,'#7d4e32');}
  else if(name==='home'){r(cx-2,cy,5,2,c);r(cx-1,cy-1,3,1,c);}
  else if(name==='bell'){r(cx-1,cy-1,3,3,'#c99a2e');}
  else if(name==='cross'){r(cx-1,cy-1,2,3,'#e0645a');r(cx-2,cy,4,1,'#e0645a');}
}

/* ---------- Công trình nhỏ ---------- */
function kitMarket(ctx,cx,base,width,height){
  const {r,box}=kitPainter(ctx);
  const w=Math.round(Math.min(width-6,58)),x=Math.round(cx-w/2);
  const awningY=base-height+10;
  r(x-2,base-3,w+4,4,'#3a2c3a22');
  box(x+3,awningY+6,3,base-awningY-8,kitColors.woodDark);box(x+w-6,awningY+6,3,base-awningY-8,kitColors.woodDark);
  box(x+2,base-14,w-4,10,kitColors.wood);r(x+2,base-14,w-4,2,kitColors.woodLight);r(x+2,base-6,w-4,1,kitColors.woodDark);
  const fruits=['#e0645a','#f5c84c','#7cc36a','#f09a5c','#9c86d6'];
  for(let i=0;i<Math.floor((w-8)/9);i++){
    const bx=x+5+i*9;
    box(bx,base-18,7,5,kitColors.woodDark);r(bx,base-19,7,3,fruits[i%fruits.length]);r(bx+1,base-19,2,1,kitColors.white);
  }
  // Mái bạt sọc.
  r(x-2,awningY-1,w+4,9,kitInk);
  for(let i=0;i<w+2;i+=6){r(x-1+i,awningY,Math.min(6,w+2-i),7,(i/6)%2?kitColors.white:kitColors.red);}
  for(let i=0;i<w+2;i+=6)r(x-1+i,awningY+7,6,2,(i/6)%2?kitColors.white:kitColors.red);
  r(x-1,awningY,w+2,1,'#ffffff88');
  return true;
}
function kitWell(ctx,cx,base){
  const {r,box}=kitPainter(ctx);
  cx=Math.round(cx);
  r(cx-12,base-3,24,4,'#3a2c3a22');
  box(cx-10,base-12,20,10,kitColors.stone);r(cx-10,base-12,20,2,kitColors.stoneLight);
  for(let i=0;i<4;i++)r(cx-9+i*5,base-8,1,4,kitColors.stoneDark);
  r(cx-7,base-11,14,1,'#5aa9c9');
  box(cx-9,base-28,2,16,kitColors.woodDark);box(cx+7,base-28,2,16,kitColors.woodDark);
  box(cx-12,base-32,24,5,kitColors.red);r(cx-12,base-32,24,1,lighten(kitColors.red,.35));
  r(cx,base-27,1,8,kitInk);box(cx-2,base-19,4,3,kitColors.wood);
  return true;
}
function kitBusStop(ctx,cx,base){
  const {r,box}=kitPainter(ctx);
  cx=Math.round(cx);
  r(cx-18,base-3,36,4,'#3a2c3a22');
  box(cx-16,base-26,2,24,kitColors.stoneDark);box(cx+14,base-26,2,24,kitColors.stoneDark);
  box(cx-18,base-30,36,5,kitColors.yellow);r(cx-18,base-30,36,1,lighten(kitColors.yellow,.4));
  box(cx-13,base-22,26,12,'#bfe6f0');r(cx-13,base-22,26,1,kitColors.white);
  box(cx-12,base-8,24,3,kitColors.wood);
  box(cx+18,base-34,7,7,kitColors.blue);r(cx+21,base-27,1,25,kitInk);r(cx+20,base-32,3,3,kitColors.white);
  return true;
}

/* ---------- Xe (nhìn ngang, 64 × 34) ---------- */
function kitVehicle(ctx,kind,width,height){
  const {r,box}=kitPainter(ctx);
  const body={taxi:kitColors.yellow,pickup:kitColors.green,ambulance:kitColors.white,bus:'#f09a5c'}[kind]??kitColors.blue;
  const base=height-3;
  r(6,base,52,3,'#3a2c3a33');
  if(kind==='bus'){
    box(4,base-22,56,18,body);r(4,base-22,56,2,lighten(body,.35));
    for(let x=8;x<50;x+=9)box(x,base-19,7,6,kitColors.glass);
    box(52,base-19,6,9,kitColors.glass);
    r(4,base-9,56,2,darken(body,.2));
  }else if(kind==='pickup'){
    box(30,base-20,18,12,body);box(33,base-18,12,6,kitColors.glass);
    box(6,base-12,52,8,body);r(6,base-12,52,1,lighten(body,.35));
    box(9,base-16,19,4,kitColors.wood);
  }else{
    box(16,base-20,30,10,body);box(19,base-18,11,6,kitColors.glass);box(32,base-18,11,6,kitColors.glass);
    box(6,base-12,52,8,body);r(6,base-12,52,1,lighten(body,.35));
    if(kind==='taxi'){box(27,base-24,8,3,kitInk);r(28,base-23,6,1,kitColors.yellow);for(let x=8;x<56;x+=4)r(x,base-8,2,1,kitInk);}
    if(kind==='ambulance'){r(10,base-9,44,2,kitColors.red);box(28,base-23,6,2,kitColors.red);}
  }
  r(56,base-10,3,3,'#fff1a0');
  for(const x of [16,46]){box(x-5,base-6,10,7,'#2b2230');r(x-2,base-4,4,3,kitColors.stone);}
  return true;
}

/* ---------- Vật nuôi (nhìn ngang) ---------- */
function kitAnimal(ctx,kind,width,height){
  const {r,box}=kitPainter(ctx);
  const s=Math.max(1,Math.floor(Math.min(width/21,height/18)));
  ctx.save();
  const ox=Math.round((width-21*s)/2),oy=height-18*s;
  ctx.translate(ox,oy);ctx.scale(s,s);
  r(3,16,16,2,'#3a2c3a33');
  if(kind==='hen'||kind==='duck'){
    const body=kind==='hen'?kitColors.white:'#f4e7b8',beak=kind==='hen'?'#f5a742':'#f5c84c';
    box(5,7,10,8,body);box(12,3,6,6,kind==='duck'?'#5aa06f':body);
    r(16,5,3,2,beak);r(15,5,1,1,kitInk);
    if(kind==='hen'){r(13,1,3,2,kitColors.red);r(17,7,1,2,kitColors.red);}
    r(6,9,5,3,darken(body,.12));
    r(8,15,1,2,beak);r(11,15,1,2,beak);
  }else{
    const body=kind==='sheep'?'#f6f1e6':kind==='cow'?kitColors.white:'#d9b48a';
    box(3,6,13,8,body);
    if(kind==='cow'){r(5,7,4,3,kitInk);r(11,9,3,3,kitInk);}
    if(kind==='sheep')for(const [x,y] of [[4,6],[8,6],[12,6],[5,10],[10,10]])r(x,y,2,1,'#e2d9c6');
    box(14,3,6,7,kind==='sheep'?'#5b4a4a':body);
    r(18,5,1,1,kitInk);r(17,8,3,2,kind==='cow'?'#f3b2b0':darken(body,.1));
    if(kind==='cow'){r(14,2,1,2,kitColors.stoneLight);r(19,2,1,2,kitColors.stoneLight);}
    for(const x of [4,7,11,14])box(x,14,2,2,kind==='sheep'?'#5b4a4a':darken(body,.3));
  }
  ctx.restore();
  return true;
}

/* ---------- Nội thất phòng học ---------- */
function kitFurniture(ctx,kind,cx,base,width,height){
  const {r,box}=kitPainter(ctx);
  cx=Math.round(cx);base=Math.round(base);
  if(kind==='bookcase'){
    const w=Math.min(width,22),h=Math.min(height,38),x=cx-Math.round(w/2);
    box(x,base-h,w,h,kitColors.wood);
    const books=['#e0645a','#6ea9e0','#f5c84c','#7cc36a','#9c86d6','#ef8fb4'];
    for(let shelf=0;shelf<3;shelf++){
      const y=base-h+3+shelf*Math.floor((h-4)/3);
      r(x+2,y,w-4,Math.floor((h-4)/3)-3,kitColors.woodDark);
      for(let i=0;i<w-5;i+=3)r(x+3+i,y+1,2,Math.floor((h-4)/3)-4,books[(i/3+shelf*2)%books.length]);
      r(x+1,y+Math.floor((h-4)/3)-2,w-2,1,kitColors.woodLight);
    }
    return true;
  }
  if(kind==='potted'){
    box(cx-4,base-8,8,7,'#d9875f');r(cx-4,base-8,8,1,'#f0a77d');
    for(const [dx,dy,c] of [[-5,-13,kitColors.leaf],[0,-17,kitColors.leafLight],[3,-12,kitColors.leaf],[-2,-11,kitColors.leafDark]])box(cx+dx,base+dy,4,4,c);
    return true;
  }
  // Bàn học: mặt bàn gỗ nhìn chếch, đồ trên bàn theo chủ đề.
  const w=Math.min(width-6,44),x=cx-Math.round(w/2),top=base-24;
  r(x,base-3,w,3,'#3a2c3a22');
  box(x,top,w,12,kitColors.woodLight);r(x,top,w,1,'#f6cf9b');
  box(x,top+12,w,5,kitColors.wood);
  for(const lx of [x+1,x+w-4])box(lx,top+17,3,5,kitColors.woodDark);
  const theme={vocabulary:['#7cc36a','#f2f0ea'],conversation:['#ef8fb4','#f2f0ea'],marketing:['#f09a5c','#f5c84c'],accounting:['#8f8cc6','#f2f0ea']}[kind]??['#6ea9e0','#f2f0ea'];
  box(x+5,top+3,10,7,theme[0]);r(x+10,top+3,1,7,darken(theme[0],.3));
  box(x+19,top+3,9,6,theme[1]);for(let i=0;i<3;i++)r(x+21,top+4+i*2,5,1,'#b9b2a8');
  box(x+w-12,top+2,4,8,'#f5c84c');r(x+w-11,top,2,2,'#ffe9a8');
  box(cx-5,base-6,10,6,lighten(theme[0],.2));
  return true;
}

/* Điểm vào chung: trả về true khi đã vẽ. */
function paintKitSprite(kind,ctx,x,base,width,height){
  if(['oak','blossom','willow','spruce'].includes(kind))return kitTree(ctx,x,base,kind,width,height);
  if(kitBuildings[kind])return kitHouse(ctx,x,base,width,height,kitBuildings[kind]);
  if(kind==='market')return kitMarket(ctx,x,base,width,height);
  if(kind==='well')return kitWell(ctx,x,base);
  if(kind==='stop')return kitBusStop(ctx,x,base);
  return false;
}
