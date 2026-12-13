/* Bộ vẽ pixel thống nhất cho nhà, cây, xe, vật nuôi và nội thất.
   Phong cách Concept: viền nâu sẫm ấm áp (#3d2616), mái ngói đất nung, tường gạch kem,
   bóng đổ mềm mại, bậc thềm và bồn hoa sinh động. */
const kitInk='#3d2616';
const kitColors={
  wall:'#fcf2dc',wallShade:'#e3cca6',brick:'#d48c6a',brickDark:'#a86446',
  wood:'#c48141',woodDark:'#7d491e',woodLight:'#e8b074',
  glass:'#96dcf0',glassLight:'#e8fbff',door:'#9e5e36',
  stone:'#c2bbb0',stoneDark:'#8f887e',stoneLight:'#e6e1d8',
  leaf:'#68b856',leafDark:'#45873e',leafLight:'#a6e079',
  blossom:'#f5a8c6',blossomDark:'#d4799f',blossomLight:'#ffd9e8',
  teal:'#5db899',tealDark:'#3e8a75',tealLight:'#9ee0be',
  pine:'#4b9464',pineDark:'#326b4b',pineLight:'#82c786',
  trunk:'#8c5838',trunkDark:'#5c3722',
  terracotta:'#d96448',terracottaDark:'#a6442e',terracottaLight:'#f28d72',
  red:'#e0645a',redDark:'#b0443f',white:'#fffcf5',yellow:'#f5c84c',yellowDark:'#c99a2e',
  blue:'#659fd9',blueDark:'#4475ab',green:'#76bf63',greenDark:'#4a8c49'
};

function kitPainter(ctx){
  const r=(x,y,w,h,c)=>{if(w<=0||h<=0)return;ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const box=(x,y,w,h,c)=>{r(x-1,y-1,w+2,h+2,kitInk);r(x,y,w,h,c);};
  const disc=(cx,cy,radius,c)=>{
    for(let dy=-radius;dy<=radius;dy++){
      const half=Math.floor(Math.sqrt(radius*radius-dy*dy)+.35);
      r(cx-half,cy+dy,half*2+1,1,c);
    }
  };
  return {r,box,disc};
}
const lighten=(c,a=.3)=>artMix(c,'#fffcf5',a);
const darken=(c,a=.25)=>artMix(c,kitInk,a);

/* ---------- Cây cối & Cây ăn quả ---------- */
function kitTree(ctx,cx,base,kind,width,height){
  const {r,disc}=kitPainter(ctx);
  cx=Math.round(cx);base=Math.round(base);
  // Bóng đổ mềm dưới gốc cây
  r(cx-10,base-2,20,3,'#3d261628');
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
  const radius=Math.max(9,Math.min(14,Math.round((width??42)/3.2)));
  const cy=base-radius-8;
  r(cx-3,cy+radius-2,6,11,kitInk);r(cx-2,cy+radius-2,4,10,kitColors.trunk);r(cx+1,cy+radius-1,1,9,kitColors.trunkDark);
  disc(cx,cy,radius+1,kitInk);disc(cx-radius/2,cy+2,radius/2+2,kitInk);disc(cx+radius/2,cy+2,radius/2+2,kitInk);
  disc(cx,cy,radius,palette[0]);disc(cx-radius/2,cy+2,radius/2+1,palette[0]);disc(cx+radius/2,cy+2,radius/2+1,palette[0]);
  for(let dx=-radius;dx<=radius;dx++){const h=Math.floor(Math.sqrt(radius*radius-dx*dx));r(cx+dx,cy+h-2,1,3,palette[1]);}
  disc(cx-3,cy-4,Math.max(2,radius/2-1),palette[2]);
  if(kind==='blossom')for(const [dx,dy] of [[-6,1],[5,-3],[2,5],[-2,-7],[7,3]])r(cx+dx,cy+dy,2,2,kitColors.white);
  if(kind==='willow')for(let dx=-radius+2;dx<radius-1;dx+=3)r(cx+dx,cy+2,1,radius-1,palette[1]);
  // Cây táo giống concept
  if(kind==='apple'||kind==='oak'){
    for(const [dx,dy] of [[-5,2],[4,-2],[1,5],[-2,-4]]){
      if(kind==='apple'){r(cx+dx-1,cy+dy-1,3,3,kitInk);r(cx+dx,cy+dy,2,2,kitColors.red);r(cx+dx,cy+dy,1,1,'#ffb3ad');}
      else r(cx+dx,cy+dy,2,1,palette[1]);
    }
  }
  return true;
}

/* ---------- Nhà & Cửa hàng Concept ---------- */
const kitBuildings={
  cottage:{roof:'#d96448',sign:'#f5c84c',name:'home',chimney:true},
  warehouse:{roof:'#8a7fc8',sign:'#c48141',name:'crate',wide:true},
  vocabulary:{roof:'#5db899',sign:'#fffcf5',name:'book'},
  conversation:{roof:'#ef8fb4',sign:'#fffcf5',name:'chat'},
  marketing:{roof:'#f09a5c',sign:'#fffcf5',name:'chart'},
  accounting:{roof:'#8f8cc6',sign:'#fffcf5',name:'coin'},
  school:{roof:'#5f7fc8',sign:'#f5c84c',name:'bell',big:true},
  clinic:{roof:'#6cc0a0',sign:'#ffffff',name:'cross',big:true,wall:'#ffffff'},
  barn:{roof:'#c9544b',sign:'#fffcf5',name:'barn',wall:'#d9675c'},
  // Các cửa hàng mới từ tranh Concept
  bakery:{roof:'#d96448',sign:'#f5c84c',name:'bakery',wall:'#fcf2dc',awning:['#e89b3c','#fffcf5']},
  cafe:{roof:'#7d491e',sign:'#68b856',name:'cafe',wall:'#d48c6a',awning:['#5db899','#fffcf5']},
  library:{roof:'#4a75ab',sign:'#f5c84c',name:'book',wall:'#fcf2dc',big:true},
  post:{roof:'#b0443f',sign:'#659fd9',name:'post',wall:'#c48141'}
};

function kitHouse(ctx,cx,base,width,height,spec){
  const {r,box}=kitPainter(ctx);
  const w=Math.round(Math.min(width-4,spec.big?68:spec.wide?64:56));
  const x=Math.round(cx-w/2);
  const wallH=Math.round(height*.44),roofH=Math.round(height*.48);
  const wallY=base-wallH-2;
  const roof=spec.roof,roofDark=darken(roof,.28),roofLight=lighten(roof,.35);
  const wall=spec.wall??kitColors.wall;

  // Bóng đổ mềm
  r(x-3,base-3,w+6,4,'#3d261626');

  // Tường mặt trước & hiệu ứng gạch nhẹ
  box(x+3,wallY,w-6,wallH,wall);
  r(x+3,wallY,w-6,2,darken(wall,.12));
  r(x+w-6,wallY+2,3,wallH-2,darken(wall,.12));
  r(x+3,base-4,w-6,2,kitColors.stoneDark);

  // Mái ngói có vân sọc ngang & mái hiên nhô ra
  for(let i=0;i<roofH;i++){
    const inset=Math.floor(i*.52);
    const rowY=wallY+2-i;
    r(x-2+inset,rowY-1,w+4-inset*2,1,kitInk);
  }
  for(let i=0;i<roofH-1;i++){
    const inset=Math.floor(i*.52);
    const rowY=wallY+1-i;
    r(x-1+inset,rowY,w+2-inset*2,1,i%3===0?roofDark:roof);
    r(x-1+inset,rowY,2,1,roofLight);
  }
  const ridgeInset=Math.floor((roofH-1)*.52);
  r(x-1+ridgeInset,wallY+2-roofH,w+2-ridgeInset*2,1,roofLight);
  r(x-3,wallY+1,w+6,2,kitInk);r(x-2,wallY+1,w+4,1,roofDark);

  // Ống khói & làn khói trắng nhẹ (như nhà Farm trong concept)
  if(spec.chimney||(!spec.big&&spec.name!=='barn'&&spec.name!=='post')){
    const chX=x+w-14,chY=wallY-roofH+4;
    box(chX,chY,5,7,kitColors.stone);r(chX,chY,5,1,kitColors.stoneLight);
    r(chX+1,chY-3,3,2,'#ffffff99');r(chX+2,chY-6,4,2,'#ffffff66');
  }

  // Cửa ra vào
  const doorW=spec.name==='barn'?18:10,doorH=Math.min(15,wallH-4);
  const doorX=Math.round(cx-doorW/2),doorY=base-doorH-2;
  box(doorX,doorY,doorW,doorH,spec.name==='barn'?kitColors.white:kitColors.door);
  if(spec.name==='barn'){
    r(doorX+1,doorY+1,doorW-2,doorH-2,kitColors.redDark);
    for(let i=0;i<doorH-2;i++){
      r(doorX+1+Math.floor(i*(doorW-3)/(doorH-3)),doorY+1+i,1,1,kitColors.white);
      r(doorX+doorW-2-Math.floor(i*(doorW-3)/(doorH-3)),doorY+1+i,1,1,kitColors.white);
    }
  }else{
    r(doorX+1,doorY+1,doorW-2,2,darken(kitColors.door,.2));
    r(doorX+doorW-3,doorY+doorH/2,1,1,kitColors.yellow);
    r(doorX+2,doorY+3,doorW-4,1,lighten(kitColors.door,.2));
  }

  // Cửa sổ kính sáng & bồn hoa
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

  // Mái hiên sọc cho Bakery / Cafe
  if(spec.awning){
    const awY=doorY-2;
    r(x+4,awY-1,w-8,5,kitInk);
    for(let i=0;i<w-10;i+=4){
      r(x+5+i,awY,Math.min(4,w-10-i),3,(i/4)%2?spec.awning[1]:spec.awning[0]);
    }
  }

  // Biển hiệu trên cửa
  const signW=spec.big?24:18;
  box(Math.round(cx-signW/2),doorY-7,signW,5,spec.sign);
  kitSignIcon(r,spec.name,Math.round(cx),doorY-5,spec.roof);

  if(spec.name==='school'){
    box(Math.round(cx)-3,wallY-roofH-2,6,6,kitColors.white);r(Math.round(cx)-1,wallY-roofH,2,2,kitInk);
    r(x+w-4,wallY-roofH-8,1,12,kitInk);box(x+w-3,wallY-roofH-8,6,4,kitColors.red);
  }
  if(spec.name==='clinic'){
    box(Math.round(cx)-4,wallY-roofH+1,8,8,kitColors.white);
    r(Math.round(cx)-1,wallY-roofH+2,2,6,kitColors.red);r(Math.round(cx)-3,wallY-roofH+4,6,2,kitColors.red);
  }
  // Hòm thư xanh trước Bưu điện (Post Office)
  if(spec.name==='post'){
    box(x+w-9,base-8,4,6,kitColors.blue);r(x+w-9,base-8,4,1,kitColors.blueDark);
  }

  // Bậc thềm đá và chậu hoa
  r(doorX-2,base-2,doorW+4,2,kitColors.stoneLight);
  for(const px of [x+3,x+w-8]){
    box(px,base-6,5,4,kitColors.woodDark);
    r(px+1,base-8,3,2,kitColors.green);
    r(px+2,base-9,1,1,kitColors.blossom);
  }
  return true;
}

function kitSignIcon(r,name,cx,cy,color){
  const c=darken(color,.25);
  if(name==='book'){r(cx-3,cy-1,3,3,c);r(cx+1,cy-1,3,3,c);}
  else if(name==='chat'){r(cx-3,cy-1,6,2,c);r(cx-2,cy+1,1,1,c);}
  else if(name==='chart'){r(cx-3,cy+1,1,1,c);r(cx-1,cy,1,2,c);r(cx+1,cy-1,1,3,c);}
  else if(name==='coin'){r(cx-1,cy-1,3,3,'#c99a2e');}
  else if(name==='crate'){r(cx-2,cy-1,5,3,'#7d491e');}
  else if(name==='home'){r(cx-2,cy,5,2,c);r(cx-1,cy-1,3,1,c);}
  else if(name==='bell'){r(cx-1,cy-1,3,3,'#c99a2e');}
  else if(name==='cross'){r(cx-1,cy-1,2,3,'#e0645a');r(cx-2,cy,4,1,'#e0645a');}
  else if(name==='bakery'){r(cx-3,cy,6,2,'#c48141');r(cx-2,cy-1,4,1,'#f5c84c');}
  else if(name==='cafe'){r(cx-2,cy-1,4,3,'#7d491e');r(cx+2,cy,1,2,'#7d491e');}
  else if(name==='post'){r(cx-3,cy-1,6,3,'#fffcf5');r(cx-2,cy-1,4,1,'#e0645a');}
}

/* ---------- Công trình nhỏ & Đài phun nước Concept ---------- */
function kitMarket(ctx,cx,base,width,height){
  const {r,box}=kitPainter(ctx);
  const w=Math.round(Math.min(width-6,58)),x=Math.round(cx-w/2);
  const awningY=base-height+10;
  r(x-2,base-3,w+4,4,'#3d261626');
  box(x+3,awningY+6,3,base-awningY-8,kitColors.woodDark);box(x+w-6,awningY+6,3,base-awningY-8,kitColors.woodDark);
  box(x+2,base-14,w-4,10,kitColors.wood);r(x+2,base-14,w-4,2,kitColors.woodLight);r(x+2,base-6,w-4,1,kitColors.woodDark);
  const fruits=['#e0645a','#f5c84c','#76bf63','#f09a5c','#9c86d6'];
  for(let i=0;i<Math.floor((w-8)/9);i++){
    const bx=x+5+i*9;
    box(bx,base-18,7,5,kitColors.woodDark);r(bx,base-19,7,3,fruits[i%fruits.length]);r(bx+1,base-19,2,1,kitColors.white);
  }
  r(x-2,awningY-1,w+4,9,kitInk);
  for(let i=0;i<w+2;i+=6){r(x-1+i,awningY,Math.min(6,w+2-i),7,(i/6)%2?kitColors.white:kitColors.terracotta);}
  for(let i=0;i<w+2;i+=6)r(x-1+i,awningY+7,6,2,(i/6)%2?kitColors.white:kitColors.terracotta);
  r(x-1,awningY,w+2,1,'#ffffff88');
  return true;
}

function kitFountain(ctx,cx,base){
  const {r,box}=kitPainter(ctx);
  cx=Math.round(cx);
  r(cx-18,base-3,36,4,'#3d261626');
  box(cx-16,base-9,32,7,kitColors.stone);
  r(cx-14,base-8,28,3,'#65b8d9');
  r(cx-12,base-7,24,1,'#bfefff');
  box(cx-4,base-17,8,8,kitColors.stoneLight);
  r(cx-1,base-23,2,6,'#96dcf0');
  r(cx-4,base-21,2,3,'#e8fbff');r(cx+2,base-21,2,3,'#e8fbff');
  return true;
}

function kitWell(ctx,cx,base){
  const {r,box}=kitPainter(ctx);
  cx=Math.round(cx);
  r(cx-12,base-3,24,4,'#3d261626');
  box(cx-10,base-12,20,10,kitColors.stone);r(cx-10,base-12,20,2,kitColors.stoneLight);
  for(let i=0;i<4;i++)r(cx-9+i*5,base-8,1,4,kitColors.stoneDark);
  r(cx-7,base-11,14,1,'#5aa9c9');
  box(cx-9,base-28,2,16,kitColors.woodDark);box(cx+7,base-28,2,16,kitColors.woodDark);
  box(cx-12,base-32,24,5,kitColors.terracotta);r(cx-12,base-32,24,1,kitColors.terracottaLight);
  r(cx,base-27,1,8,kitInk);box(cx-2,base-19,4,3,kitColors.wood);
  return true;
}

function kitBusStop(ctx,cx,base){
  const {r,box}=kitPainter(ctx);
  cx=Math.round(cx);
  r(cx-18,base-3,36,4,'#3d261626');
  box(cx-16,base-26,2,24,kitColors.stoneDark);box(cx+14,base-26,2,24,kitColors.stoneDark);
  box(cx-18,base-30,36,5,kitColors.yellow);r(cx-18,base-30,36,1,lighten(kitColors.yellow,.4));
  box(cx-13,base-22,26,12,'#bfe6f0');r(cx-13,base-22,26,1,kitColors.white);
  box(cx-12,base-8,24,3,kitColors.wood);
  box(cx+18,base-34,7,7,kitColors.blue);r(cx+21,base-27,1,25,kitInk);r(cx+20,base-32,3,3,kitColors.white);
  return true;
}

/* ---------- Xe & Tàu điện phố (Tram) ---------- */
function kitVehicle(ctx,kind,width,height){
  const {r,box}=kitPainter(ctx);
  const body={taxi:kitColors.yellow,pickup:kitColors.green,ambulance:kitColors.white,bus:'#f09a5c',tram:'#e8c882'}[kind]??kitColors.blue;
  const base=height-3;
  r(6,base,52,3,'#3d261633');
  if(kind==='tram'){
    // Tàu điện cổ điển màu kem & cam đất như góc phải dưới tranh Concept
    r(18,base-27,28,1,kitInk);r(24,base-26,1,3,kitInk);r(39,base-26,1,3,kitInk);
    box(4,base-23,56,19,body);
    r(4,base-12,56,4,kitColors.terracotta);
    for(let x=8;x<50;x+=9)box(x,base-20,7,7,kitColors.glass);
    r(56,base-10,3,3,'#fff5a8');
  }else if(kind==='bus'){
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
  for(const x of [16,46]){box(x-5,base-6,10,7,'#3d2616');r(x-2,base-4,4,3,kitColors.stone);}
  return true;
}

/* ---------- Vật nuôi ---------- */
function kitAnimal(ctx,kind,width,height){
  const {r,box}=kitPainter(ctx);
  const s=Math.max(1,Math.floor(Math.min(width/21,height/18)));
  ctx.save();
  const ox=Math.round((width-21*s)/2),oy=height-18*s;
  ctx.translate(ox,oy);ctx.scale(s,s);
  r(3,16,16,2,'#3d261633');
  if(kind==='hen'||kind==='duck'){
    const body=kind==='hen'?kitColors.white:'#f4e7b8',beak=kind==='hen'?'#f5a742':'#f5c84c';
    box(5,7,10,8,body);box(12,3,6,6,kind==='duck'?'#5aa06f':body);
    r(16,5,3,2,beak);r(15,5,1,1,kitInk);
    if(kind==='hen'){r(13,1,3,2,kitColors.red);r(17,7,1,2,kitColors.red);}
    r(6,9,5,3,darken(body,.12));
    r(8,15,1,2,beak);r(11,15,1,2,beak);
  }else if(kind==='dog'){
    // Chú chó vàng đi theo nhân vật
    box(4,8,11,6,'#d99b52');box(13,4,6,6,'#d99b52');
    r(13,5,2,4,'#8c582c');r(18,6,1,1,kitInk);r(2,7,2,3,'#d99b52');
    for(const x of [5,8,11,13])box(x,14,2,2,'#b87333');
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
    const books=['#e0645a','#659fd9','#f5c84c','#76bf63','#9c86d6','#ef8fb4'];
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
  const w=Math.min(width-6,44),x=cx-Math.round(w/2),top=base-24;
  r(x,base-3,w,3,'#3d261626');
  box(x,top,w,12,kitColors.woodLight);r(x,top,w,1,'#f6cf9b');
  box(x,top+12,w,5,kitColors.wood);
  for(const lx of [x+1,x+w-4])box(lx,top+17,3,5,kitColors.woodDark);
  const theme={vocabulary:['#76bf63','#fffcf5'],conversation:['#ef8fb4','#fffcf5'],marketing:['#f09a5c','#f5c84c'],accounting:['#8f8cc6','#fffcf5']}[kind]??['#659fd9','#fffcf5'];
  box(x+5,top+3,10,7,theme[0]);r(x+10,top+3,1,7,darken(theme[0],.3));
  box(x+19,top+3,9,6,theme[1]);for(let i=0;i<3;i++)r(x+21,top+4+i*2,5,1,'#c2bbb0');
  box(x+w-12,top+2,4,8,'#f5c84c');r(x+w-11,top,2,2,'#ffe9a8');
  box(cx-5,base-6,10,6,lighten(theme[0],.2));
  return true;
}

/* Điểm vào chung */
function paintKitSprite(kind,ctx,x,base,width,height){
  if(['oak','blossom','willow','spruce','apple'].includes(kind))return kitTree(ctx,x,base,kind,width,height);
  if(kitBuildings[kind])return kitHouse(ctx,x,base,width,height,kitBuildings[kind]);
  if(kind==='market')return kitMarket(ctx,x,base,width,height);
  if(kind==='fountain')return kitFountain(ctx,x,base);
  if(kind==='well')return kitWell(ctx,x,base);
  if(kind==='stop')return kitBusStop(ctx,x,base);
  return false;
}
