/* Bộ vẽ pixel cho phố đi ngang: mặt tiền nhà, đồ vật bên đường, xe và nội thất.
   Bảng màu "Phố chiều" dựa trên bảng "Đất" 16 màu (paletadecolores.org) thêm vài màu nhấn của bảng "Retro".
   Mọi hình vẽ ở độ phân giải gốc (1 đơn vị = 1 điểm ảnh) rồi được phóng to khi hiện lên màn hình. */
const P={ink:'#1f1a24',sky:'#2b3440',back:'#36404d',back2:'#2f3844',hill:'#466338',hill2:'#3a5530',
  walk:'#b9b2a6',walk2:'#a9a296',walkLine:'#968f83',curb:'#7d776d',road:'#3d4048',road2:'#44474f',lane:'#e8d4bc',
  dirt:'#b38c6c',dirt2:'#a07a5c',grass:'#5b7a3f',grass2:'#6c8a4a',grass3:'#4f6c36',sand:'#d9c296',sea:'#366274',sea2:'#6ea1ad',
  brick:'#8c4744',brick2:'#764036',mortar:'#5e302c',cream:'#e8d4bc',cream2:'#d1bfa5',teal:'#366274',teal2:'#6ea1ad',
  white:'#e8e6df',white2:'#c9c6bd',wood:'#764d36',wood2:'#b38c6c',wood3:'#5a3a28',roof:'#a03d44',roof2:'#c77f6c',
  glass:'#6ea1ad',glass2:'#bfdee1',glassDark:'#162935',green:'#466338',green2:'#899b68',green3:'#172c1a',leaf:'#5b7a3f',
  gold:'#d58c38',gold2:'#fbd8a5',red:'#a12f2f',pink:'#c45a7a',pink2:'#edc4af',purple:'#3b2f55',purple2:'#7241a0',
  blue:'#0e5caf',blue2:'#86acff',neon:'#f48e74',neon2:'#62c689',flat:'#5b5f68',flat2:'#6c707a',stone:'#9b9ea5',stone2:'#7a7d85'};
const STREET={H:270,GROUND:122,WALK_TOP:122,WALK_BOT:160,ROAD_TOP:164,ROAD_BOT:216,LANE:189};

/* ---------- Bút vẽ cơ bản ---------- */
function newCanvas(w,h){const k=document.createElement('canvas');k.width=w;k.height=h;const c=k.getContext('2d');c.imageSmoothingEnabled=false;return [k,c];}
function R(c,x,y,w,h,col){if(w<=0||h<=0)return;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function boxed(c,x,y,w,h,col){R(c,x,y,w,h,P.ink);R(c,x+1,y+1,w-2,h-2,col);}
function tone(hex,amt){const n=parseInt(hex.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(amt<0?v*(1+amt):v+(255-v)*amt)));return '#'+((f(n>>16)<<16)|(f((n>>8)&255)<<8)|f(n&255)).toString(16).padStart(6,'0');}
function blob(c,cx,cy,r,col){for(let dy=-r;dy<=r;dy++){const half=Math.round(Math.sqrt(r*r-dy*dy));R(c,cx-half,cy+dy,half*2,1,col);}}

/* Chữ 3x5 cho biển hiệu (chỉ chữ in hoa không dấu và số). */
const F3={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',' ':'000000000000000','-':'000000111000000','!':'010010010000010','+':'000010111010000','.':'000000000000010','&':'010101010101011'};
const textWidth3=s=>s.length*4-1;
function text3(c,s,x,y,color){c.fillStyle=color;[...s.toUpperCase()].forEach((ch,i)=>{const g=F3[ch]||F3[' '];for(let k=0;k<15;k++)if(g[k]==='1')c.fillRect(x+i*4+k%3,y+Math.floor(k/3),1,1);});}
function signBoard(c,txt,cx,y,bg,fg){const w=textWidth3(txt)+8;const x=Math.round(cx-w/2);boxed(c,x,y,w,11,bg);R(c,x+1,y+1,w-2,1,tone(bg,.18));text3(c,txt,x+4,y+3,fg);return w;}
function neonSign(c,txt,cx,y,col){const w=textWidth3(txt)+10;const x=Math.round(cx-w/2);boxed(c,x,y,w,13,'#1f1a24');R(c,x+2,y+2,w-4,1,col);R(c,x+2,y+10,w-4,1,col);text3(c,txt,x+5,y+4,col);}

/* ---------- Chi tiết mặt tiền ---------- */
let windowLog=null; // ghi lại vị trí cửa sổ để thắp đèn ban đêm
function windowAt(c,x,y,w,h,sill=P.white,curtain=null){
  R(c,x-1,y-1,w+2,h+2,P.ink);R(c,x,y,w,h,P.glass);R(c,x,y,w,2,P.glass2);R(c,x+1,y+2,1,h-3,P.glass2);R(c,x,y+h-1,w,1,P.glassDark);
  if(w>12)R(c,x+Math.floor(w/2),y,1,h,P.ink);
  if(curtain){R(c,x,y,3,h-1,curtain);R(c,x+w-3,y,3,h-1,curtain);}
  R(c,x-2,y+h,w+4,2,sill);
  windowLog?.push([x,y,w,h]);
}
function flowerBox(c,x,y,w,col){R(c,x,y,w,3,P.ink);R(c,x+1,y,w-2,2,P.wood);for(let i=1;i<w-1;i+=3){R(c,x+i,y-2,2,2,col);R(c,x+i+1,y-3,1,1,P.leaf);}}
function awning(c,x,y,w,a,b){R(c,x-1,y-1,w+2,9,P.ink);for(let i=0;i<w;i+=6)R(c,x+i,y,Math.min(6,w-i),7,(i/6)%2?b:a);for(let i=0;i<w;i+=6)R(c,x+i+1,y+7,Math.min(4,w-i-1),2,(i/6)%2?b:a);R(c,x,y,w,1,'#ffffff40');}
function doorAt(c,x,y,w,h,col=P.wood,glass=true){R(c,x-1,y-1,w+2,h+1,P.ink);R(c,x,y,w,h,col);R(c,x,y,w,1,tone(col,.2));if(glass){R(c,x+2,y+2,w-4,Math.round(h*.45),P.glass);R(c,x+2,y+2,w-4,1,P.glass2);}R(c,x+w-3,y+Math.round(h*.6),1,2,P.gold2);R(c,x-2,y+h-1,w+4,2,P.stone2);}
function doubleDoor(c,cx,y,h,col){doorAt(c,cx-10,y,10,h,col);doorAt(c,cx+1,y,10,h,col);}
function flatRoof(c,x,y,w,col){R(c,x-2,y-7,w+4,8,P.ink);R(c,x-1,y-6,w+2,6,col);R(c,x-1,y-6,w+2,1,tone(col,.2));R(c,x+6,y-12,10,6,P.ink);R(c,x+7,y-11,8,4,P.stone);R(c,x+w-20,y-10,12,4,P.ink);R(c,x+w-19,y-9,10,2,P.white2);}
function tileRoof(c,x,y,w,h,col){ // mái ngói nhìn từ trên xuống phía trước, có mép đua
  R(c,x-5,y-h-1,w+10,h+2,P.ink);R(c,x-4,y-h,w+8,h,col);
  for(let ry=y-h+3;ry<y;ry+=4)R(c,x-4,ry,w+8,1,tone(col,-.22));
  for(let i=0;i<w+8;i+=6)for(let ry=y-h;ry<y;ry+=8)R(c,x-4+i+((ry/4)%2?3:0),ry,1,3,tone(col,-.15));
  R(c,x-4,y-h,w+8,2,tone(col,.25));R(c,x-5,y-1,w+10,2,tone(col,-.4));
}
function gableRoof(c,x,y,w,h,col){ // mái nhọn hình thang, đầu hồi phía trước
  for(let i=0;i<=h;i++){const inset=Math.round((h-i)*w*0.32/h);R(c,x-4+inset,y-i,w+8-inset*2,1,i===h?P.ink:col);}
  for(let i=0;i<=h;i++){const inset=Math.round((h-i)*w*0.32/h);R(c,x-5+inset,y-i,1,1,P.ink);R(c,x+w+4-inset,y-i,1,1,P.ink);}
  for(let ry=y-h+3;ry<y;ry+=3){const inset=Math.round((h-(y-ry))*w*0.32/h);R(c,x-3+inset,ry,w+6-inset*2,1,tone(col,-.2));}
  R(c,x-5,y,w+10,2,P.ink);
}
function chimney(c,x,y){R(c,x,y-10,8,12,P.ink);R(c,x+1,y-9,6,10,P.brick);R(c,x,y-11,8,2,P.ink);}
function brickTexture(c,x,y,w,h,base,mortar){R(c,x,y,w,h,base);for(let ry=y+3;ry<y+h;ry+=4){R(c,x,ry,w,1,mortar);for(let i=((ry-y)/4)%2?0:4;i<w;i+=8)R(c,x+i,ry-3,1,3,mortar);}}
function sidingTexture(c,x,y,w,h,base){R(c,x,y,w,h,base);for(let ry=y+4;ry<y+h;ry+=5)R(c,x,ry,w,1,tone(base,-.14));}
function plankTexture(c,x,y,w,h,base){R(c,x,y,w,h,base);for(let i=0;i<w;i+=5)R(c,x+i,y,1,h,tone(base,-.18));for(let i=0;i<w;i+=5)R(c,x+i+2,y+((i*7)%h),1,2,tone(base,.12));}
function timberTexture(c,x,y,w,h,plaster,beam){R(c,x,y,w,h,plaster);R(c,x,y,w,2,beam);R(c,x,y+h-2,w,2,beam);for(let i=0;i<=w-2;i+=Math.max(12,Math.round(w/5)))R(c,x+i,y,2,h,beam);R(c,x,y+Math.round(h/2),w,2,beam);}
function tileTexture(c,x,y,w,h,base){R(c,x,y,w,h,base);for(let ry=y;ry<y+h;ry+=6)R(c,x,ry,w,1,tone(base,-.08));for(let i=0;i<w;i+=6)R(c,x+i,y,1,h,tone(base,-.08));}
function lantern(c,x,y,col=P.red){R(c,x,y-4,1,4,P.ink);R(c,x-3,y,7,7,P.ink);R(c,x-2,y+1,5,5,col);R(c,x-2,y+2,5,1,P.gold2);R(c,x,y+7,1,2,P.gold);}

/* ---------- Mặt tiền theo từng loại nhà ----------
   Mỗi hàm vẽ từ mép trái x, chiều rộng w, chiều cao h tính lên từ mặt đất. Trả về vị trí cửa (giữa). */
const FACADES={
  cottage(c,x,w,h,o){ // nhà ngói gỗ kiểu làng quê
    const top=STREET.GROUND-h;timberTexture(c,x,top,w,h,o.wall??P.cream,P.wood3);R(c,x-1,top,1,h,P.ink);R(c,x+w,top,1,h,P.ink);
    gableRoof(c,x,top+2,w,24,o.roof??P.roof);if(o.chimney!==false)chimney(c,x+w-22,top-12);
    windowAt(c,x+8,top+12,14,12,P.wood2,o.curtain);windowAt(c,x+w-22,top+12,14,12,P.wood2,o.curtain);
    flowerBox(c,x+7,top+27,16,o.flower??P.pink);flowerBox(c,x+w-23,top+27,16,o.flower??P.pink);
    const d=x+Math.round(w/2);doorAt(c,d-7,STREET.GROUND-26,14,26,o.door??P.wood,false);R(c,d-9,STREET.GROUND-30,18,3,P.ink);R(c,d-8,STREET.GROUND-29,16,1,P.wood2);
    if(o.sign)signBoard(c,o.sign,d,top+4,o.signBg??P.cream,o.signFg??P.wood3);
    if(o.lantern)lantern(c,d+12,STREET.GROUND-32,P.gold);
    return d;
  },
  barn(c,x,w,h,o){
    const top=STREET.GROUND-h;plankTexture(c,x-1,top,w+2,h,P.red);R(c,x-1,top,1,h,P.ink);R(c,x+w,top,1,h,P.ink);
    gableRoof(c,x,top+2,w,22,P.flat);
    R(c,x+w/2-6,top+8,12,10,P.ink);R(c,x+w/2-5,top+9,10,8,P.glassDark);R(c,x+w/2-5,top+9,10,1,P.white);
    const d=x+Math.round(w/2);R(c,d-17,STREET.GROUND-36,34,36,P.ink);R(c,d-16,STREET.GROUND-35,32,35,P.wood);
    for(const s of [-1,1]){for(let i=0;i<16;i++){R(c,d+s*(i)-(s<0?1:0),STREET.GROUND-35+Math.round(i*35/16),1,2,P.white);R(c,d+s*(16-i)-(s<0?1:0),STREET.GROUND-35+Math.round(i*35/16),1,2,P.white);}}
    R(c,d-16,STREET.GROUND-35,32,2,P.white);R(c,d,STREET.GROUND-35,1,35,P.ink);
    signBoard(c,o.sign??'BARN',d,top+20,P.cream,P.red);return d;
  },
  mill(c,x,w,h,o){ // xưởng chế biến gạch có ống khói và bánh xe gió
    const top=STREET.GROUND-h;brickTexture(c,x,top,w,h,P.cream2,tone(P.cream2,-.2));R(c,x-1,top,1,h,P.ink);R(c,x+w,top,1,h,P.ink);
    tileRoof(c,x,top,w,10,P.teal);chimney(c,x+10,top-10);chimney(c,x+22,top-10);
    for(let i=0;i<3;i++)windowAt(c,x+8+i*Math.round((w-16)/3),top+8,14,10,P.white2);
    signBoard(c,o.sign??'FACTORY',x+w/2,top+26,P.teal,P.gold2);
    const d=x+Math.round(w/2);R(c,d-14,STREET.GROUND-28,28,28,P.ink);for(let i=0;i<6;i++)R(c,d-13,STREET.GROUND-27+i*4,26,3,i%2?P.flat:P.flat2);
    for(let i=0;i<4;i++){R(c,x+w-14+i,STREET.GROUND-12,2,12,P.ink);}R(c,x+w-16,STREET.GROUND-14,10,3,P.gold);
    return d;
  },
  field(c,x,w,h,o){ // ruộng: hàng rào, luống, cổng
    const g=STREET.GROUND;R(c,x,g-46,w,46,P.dirt2);
    for(let row=0;row<4;row++){const y=g-42+row*10;R(c,x+4,y,w-8,7,P.dirt);R(c,x+4,y+6,w-8,1,tone(P.dirt,-.3));
      for(let i=x+8;i<x+w-8;i+=8){const col=[P.gold,P.leaf,P.green2,P.gold][row];R(c,i,y-3,3,4,col);R(c,i+1,y-5,1,2,tone(col,.2));}}
    for(let fx=x;fx<=x+w;fx+=8){R(c,fx,g-14,2,14,P.ink);R(c,fx,g-13,1,12,P.wood2);}R(c,x,g-11,w,1,P.wood3);R(c,x,g-6,w,1,P.wood3);
    const d=x+Math.round(w/2);R(c,d-10,g-16,20,16,P.dirt2);R(c,d-11,g-17,2,17,P.ink);R(c,d+9,g-17,2,17,P.ink);
    signBoard(c,o.sign??'FARM',d,g-64,P.wood2,P.wood3);R(c,d-1,g-53,2,8,P.ink);
    // bù nhìn
    R(c,x+18,g-60,2,20,P.wood3);R(c,x+12,g-54,14,2,P.wood3);R(c,x+15,g-64,8,7,P.ink);R(c,x+16,g-63,6,5,P.gold2);R(c,x+13,g-66,12,3,P.gold);
    return d;
  },
  garden(c,x,w,h,o){
    const g=STREET.GROUND;R(c,x,g-40,w,40,P.grass2);
    for(let i=0;i<70;i++){const fx=x+4+(i*37)%(w-8),fy=g-36+(i*23)%30;R(c,fx,fy,2,2,[P.pink,P.gold2,P.white,P.neon,P.blue2][i%5]);R(c,fx,fy+2,1,2,P.leaf);}
    const d=x+Math.round(w/2);R(c,d-12,g-50,2,50,P.ink);R(c,d+10,g-50,2,50,P.ink);R(c,d-13,g-54,26,5,P.ink);R(c,d-12,g-53,24,3,P.green2);
    for(let i=0;i<8;i++)R(c,d-12+i*3,g-56+(i%2),2,2,P.pink);
    for(let fx=x;fx<=x+w;fx+=6)if(Math.abs(fx-d)>12){R(c,fx,g-9,1,9,P.ink);R(c,fx+1,g-8,1,7,P.white);}R(c,x,g-7,w,1,P.white2);
    signBoard(c,o.sign??'GARDEN',d,g-68,P.cream,P.green);return d;
  },
  stall(c,x,w,h,o){ // dãy sạp chợ có mái che
    const g=STREET.GROUND,top=g-h;R(c,x-1,top-1,w+2,h+1,P.ink);R(c,x,top,w,h,tone(P.cream2,-.08));
    tileRoof(c,x,top,w,10,o.roof??P.teal);
    if(o.sign)signBoard(c,o.sign,x+w/2,top+4,P.red,P.gold2);
    const n=Math.max(1,Math.floor(w/40));const sw=Math.floor(w/n);
    for(let i=0;i<n;i++){const sx=x+2+i*sw;awning(c,sx,g-44,sw-6,i%2?P.green2:P.roof2,P.cream);R(c,sx,g-35,sw-6,35,tone(P.cream2,-.15));
      R(c,sx+2,g-17,sw-10,17,P.ink);R(c,sx+3,g-16,sw-12,15,P.wood2);
      const goods=o.goods??[[P.red,P.green],[P.gold,P.neon],[P.green2,P.leaf],[P.pink,P.purple2]];const pair=goods[i%goods.length];
      for(let gx=0;gx<(sw-14)/6;gx++)for(let gy=0;gy<2;gy++)R(c,sx+5+gx*6,g-14+gy*5,4,4,pair[(gx+gy)%2]);}
    return x+Math.round(w/2);
  },
  shop(c,x,w,h,o){ // nhà phố có cửa hàng tầng trệt
    const g=STREET.GROUND,top=g-h;R(c,x-1,top-1,w+2,h+1,P.ink);
    const wall=o.wall??P.cream,tex=o.texture??'plaster';
    if(tex==='brick')brickTexture(c,x,top,w,h,wall,o.mortar??tone(wall,-.28));
    else if(tex==='siding')sidingTexture(c,x,top,w,h,wall);
    else if(tex==='wood')plankTexture(c,x,top,w,h,wall);
    else if(tex==='tile')tileTexture(c,x,top,w,h,wall);
    else {R(c,x,top,w,h,wall);R(c,x,top,w,2,tone(wall,.2));}
    if(o.roof==='tile')tileRoof(c,x,top,w,12,o.roofColor??P.roof);
    else if(o.roof==='gable')gableRoof(c,x,top+2,w,20,o.roofColor??P.roof);
    else flatRoof(c,x,top,w,o.roofColor??P.flat);
    const floors=o.floors??1,cols=o.cols??Math.max(2,Math.floor(w/30));
    for(let f=0;f<floors;f++)for(let i=0;i<cols;i++){
      const ww=o.winW??14,gap=(w-cols*ww)/(cols+1);
      windowAt(c,x+gap+i*(ww+gap),top+8+f*(o.floorH??22),ww,o.winH??12,o.sill??P.white,o.curtain);
      if(o.balcony&&f<floors){const bx=x+gap+i*(ww+gap)-3,by=top+8+f*(o.floorH??22)+(o.winH??12)+2;R(c,bx,by,ww+6,1,P.ink);for(let rx=bx;rx<bx+ww+6;rx+=3)R(c,rx,by-4,1,4,P.ink);}
    }
    const signY=top+8+floors*(o.floorH??22)-2,d=x+Math.round(w/2)+(o.doorShift??0);
    if(o.sign){if(o.neon)neonSign(c,o.sign,x+w/2,signY,o.neon);else signBoard(c,o.sign,x+w/2,signY,o.signBg??P.cream,o.signFg??P.wood3);}
    const front=o.front??'awning';
    if(front==='awning'){awning(c,x+4,g-40,w-8,o.awningA??P.cream,o.awningB??P.roof);windowAt(c,x+8,g-29,Math.max(14,(w-40)/2),18,o.sill??P.white);windowAt(c,x+w-8-Math.max(14,(w-40)/2),g-29,Math.max(14,(w-40)/2),18,o.sill??P.white);doorAt(c,d-7,g-27,14,27,o.door??P.wood);}
    else if(front==='glass'){R(c,x+4,g-38,w-8,38,P.ink);R(c,x+5,g-37,w-10,37,P.glass);R(c,x+5,g-37,w-10,2,P.glass2);for(let i=x+5;i<x+w-6;i+=Math.round((w-10)/4))R(c,i,g-37,1,37,P.ink);windowLog?.push([x+5,g-37,w-10,37]);doorAt(c,d-8,g-28,16,28,o.door??P.white2);}
    else if(front==='columns'){for(let i=0;i<5;i++){const cxx=x+8+i*Math.round((w-22)/4);R(c,cxx,g-40,7,40,P.ink);R(c,cxx+1,g-39,5,39,P.white);R(c,cxx+1,g-39,1,39,'#ffffff');}R(c,x+2,g-44,w-4,5,P.ink);R(c,x+3,g-43,w-6,3,P.white2);doubleDoor(c,d,g-30,30,P.wood);}
    else if(front==='garage'){R(c,d-16,g-30,32,30,P.ink);for(let i=0;i<7;i++)R(c,d-15,g-29+i*4,30,3,i%2?P.flat:P.flat2);}
    else if(front==='double'){doubleDoor(c,d,g-30,30,o.door??P.teal);windowAt(c,x+8,g-28,20,16,o.sill??P.white);windowAt(c,x+w-28,g-28,20,16,o.sill??P.white);}
    return d;
  }
};

/* ---------- Đồ vật bên đường ---------- */
function tree(c,x,y,r,col=P.leaf){R(c,x-2,y-10,4,12,P.ink);R(c,x-1,y-10,2,12,P.wood);
  blob(c,x,y-10-r,r+1,P.ink);blob(c,x,y-10-r,r,col);blob(c,x-3,y-13-r,Math.max(2,r-5),tone(col,.22));for(let i=0;i<6;i++)R(c,x-r+4+i*5,y-6-r+(i%2)*6,2,2,tone(col,-.2));}
function pine(c,x,y,h){R(c,x-1,y-6,3,8,P.wood3);for(let i=0;i<4;i++){const w=6+i*4,ty=y-h+i*Math.round(h/5);R(c,x-w/2-1,ty-1,w+2,8,P.ink);R(c,x-w/2,ty,w,6,i%2?P.green:P.grass3);}}
const PROPS={
  lamp(c,x){const g=STREET.GROUND;R(c,x,g-44,2,48,P.ink);R(c,x-4,g-48,10,5,P.ink);R(c,x-3,g-47,8,3,P.gold2);R(c,x-2,g+2,6,3,P.ink);return {glow:[x+1,g-46]};},
  hydrant(c,x){const g=STREET.GROUND;R(c,x,g+4,7,10,P.ink);R(c,x+1,g+5,5,8,P.red);R(c,x-1,g+8,9,2,P.ink);R(c,x+2,g+3,3,2,P.ink);},
  bins(c,x){const g=STREET.GROUND;for(let i=0;i<2;i++){R(c,x+i*10,g-14,9,14,P.ink);R(c,x+1+i*10,g-13,7,12,i?P.green:P.flat);R(c,x+i*10,g-15,9,2,P.ink);}},
  bus(c,x){const g=STREET.GROUND;R(c,x,g-30,2,36,P.ink);boxed(c,x-10,g-36,30,8,P.blue);text3(c,'BUS',x-3,g-34,'#ffffff');R(c,x+6,g-24,26,22,P.ink);R(c,x+7,g-23,24,20,P.glass);R(c,x+7,g-23,24,2,P.glass2);R(c,x+7,g-8,24,3,P.wood);},
  cart(c,x,label='BANH MI'){const g=STREET.GROUND;R(c,x,g+2,38,18,P.ink);R(c,x+1,g+3,36,16,P.gold);R(c,x+1,g+3,36,4,P.gold2);text3(c,label,x+19-textWidth3(label)/2,g+10,P.brick2);
    R(c,x+3,g-12,32,4,P.ink);R(c,x+4,g-11,30,2,P.red);R(c,x+4,g-8,1,10,P.ink);R(c,x+33,g-8,1,10,P.ink);for(let i=0;i<3;i++)R(c,x+9+i*8,g,6,3,'#d9a060');
    R(c,x+4,g+20,6,6,P.ink);R(c,x+5,g+21,4,4,P.stone);R(c,x+28,g+20,6,6,P.ink);R(c,x+29,g+21,4,4,P.stone);},
  bench(c,x){const g=STREET.GROUND;R(c,x,g-6,30,3,P.ink);R(c,x+1,g-5,28,1,P.wood2);R(c,x,g-12,30,3,P.ink);R(c,x+1,g-11,28,1,P.wood2);R(c,x+2,g-3,2,4,P.ink);R(c,x+26,g-3,2,4,P.ink);},
  well(c,x){const g=STREET.GROUND;R(c,x,g-14,24,14,P.ink);R(c,x+1,g-13,22,12,P.stone);for(let i=0;i<22;i+=5)R(c,x+1+i,g-13,1,12,P.stone2);R(c,x+2,g-32,2,18,P.ink);R(c,x+20,g-32,2,18,P.ink);R(c,x-2,g-36,28,5,P.ink);R(c,x-1,g-35,26,3,P.roof);R(c,x+11,g-30,1,10,P.ink);R(c,x+9,g-21,5,4,P.wood);},
  board(c,x){const g=STREET.GROUND;R(c,x+2,g-30,2,30,P.ink);R(c,x+24,g-30,2,30,P.ink);boxed(c,x-2,g-38,32,20,P.wood2);for(let i=0;i<3;i++){R(c,x+2+i*9,g-35,7,8,P.cream);R(c,x+3+i*9,g-33,5,1,P.ink);R(c,x+3+i*9,g-31,4,1,P.ink);}text3(c,'ORDERS',x+3,g-25,P.wood3);},
  fence(c,x,len=60){const g=STREET.GROUND;for(let fx=x;fx<=x+len;fx+=6){R(c,fx,g-12,2,12,P.ink);R(c,fx,g-11,1,10,P.wood2);}R(c,x,g-9,len,1,P.wood3);R(c,x,g-5,len,1,P.wood3);},
  haystack(c,x){const g=STREET.GROUND;blob(c,x+10,g-6,11,P.ink);blob(c,x+10,g-6,10,P.gold);for(let i=0;i<5;i++)R(c,x+2+i*4,g-12+(i%2)*3,3,1,P.gold2);R(c,x-2,g-1,24,2,P.dirt2);},
  windmill(c,x){const g=STREET.GROUND;R(c,x,g-50,14,50,P.ink);R(c,x+1,g-49,12,49,P.cream);for(let y=g-44;y<g;y+=8)R(c,x+1,y,12,1,P.cream2);R(c,x+4,g-14,6,14,P.wood);
    const cx=x+7,cy=g-50;for(let i=0;i<22;i++){R(c,cx-1+i,cy-1+Math.round(i*.2),2,2,P.wood3);R(c,cx-i,cy-1-Math.round(i*.2),2,2,P.wood3);R(c,cx-1+Math.round(i*.2),cy-i,2,2,P.wood3);R(c,cx-1-Math.round(i*.2),cy+i,2,2,P.wood3);}
    blob(c,cx,cy,3,P.ink);blob(c,cx,cy,2,P.roof);},
  pond(c,x){const g=STREET.GROUND;R(c,x,g-26,70,26,P.ink);R(c,x+1,g-25,68,24,P.sea);for(let i=0;i<6;i++)R(c,x+6+i*11,g-20+(i%2)*8,6,1,P.sea2);R(c,x+50,g-32,2,10,P.green);R(c,x+54,g-30,2,8,P.green);R(c,x+8,g-14,8,4,P.leaf);},
  palm(c,x){const g=STREET.GROUND;for(let i=0;i<44;i++)R(c,x+Math.round(Math.sin(i/14)*3),g-i,3,1,i%4?P.wood2:P.wood3);
    for(const [dx,dy] of [[-14,4],[14,4],[-10,-4],[10,-4],[0,-6]]){for(let i=0;i<12;i++)R(c,x+1+Math.round(dx*i/12),g-44+Math.round(dy*i/12)+Math.round(i*i/30),3,2,P.green);}},
  pier(c,x,len=120){const g=STREET.GROUND;R(c,x,g-10,len,10,P.ink);plankTexture(c,x+1,g-9,len-2,8,P.wood2);for(let px=x+4;px<x+len;px+=14)R(c,px,g-2,3,10,P.wood3);
    R(c,x+len-30,g-40,4,30,P.ink);R(c,x+len-26,g-40,16,10,P.ink);R(c,x+len-25,g-39,14,8,P.cream);text3(c,'PIER',x+len-24,g-37,P.teal);},
  boat(c,x){const g=STREET.GROUND;R(c,x,g-24,48,10,P.ink);R(c,x+2,g-23,44,8,P.white);R(c,x+2,g-17,44,2,P.red);R(c,x+20,g-44,2,22,P.ink);for(let i=0;i<18;i++)R(c,x+22,g-44+i,Math.round(i*.8),1,P.cream);},
  fountain(c,x){const g=STREET.GROUND;R(c,x,g-12,40,12,P.ink);R(c,x+1,g-11,38,10,P.stone);R(c,x+3,g-11,34,4,P.sea2);R(c,x+17,g-30,6,20,P.ink);R(c,x+18,g-29,4,18,P.stone);for(let i=0;i<5;i++)R(c,x+19+((i%2)?-6+i*3:6-i*3),g-34+i*4,2,3,P.glass2);},
  sign(c,x,txt){const g=STREET.GROUND;R(c,x+12,g-24,2,24,P.ink);boxed(c,x-4,g-34,34,11,P.wood);text3(c,txt,x+13-textWidth3(txt)/2,g-31,P.gold2);},
  billboard(c,x,txt='SALE'){const g=STREET.GROUND;R(c,x+18,g-60,3,60,P.ink);boxed(c,x,g-84,40,26,P.teal);R(c,x+3,g-81,34,20,P.gold2);blob(c,x+12,g-71,5,P.red);text3(c,txt,x+20,g-73,P.ink);},
  bushes(c,x){const g=STREET.GROUND;blob(c,x+8,g-5,7,P.ink);blob(c,x+8,g-5,6,P.green);blob(c,x+20,g-4,6,P.ink);blob(c,x+20,g-4,5,P.leaf);}
};

/* ---------- Xe nhìn ngang, thấy nóc ---------- */
function vehicleFrame(kind,color,frame){
  const W={sedan:44,taxi:44,van:46,bus:84,truck:58,pickup:50,ambulance:52,tractor:40,scooter:24}[kind]??44;
  const H={bus:34,truck:30,ambulance:30,tractor:30,scooter:22}[kind]??24;
  const [k,c]=newCanvas(W,H+2);
  const dark=tone(color,-.28),light=tone(color,.22);
  R(c,3,H-2,W-6,3,'#00000055');
  if(kind==='bus'){
    boxed(c,1,2,W-2,H-8,color);R(c,2,3,W-4,4,light);
    R(c,4,8,W-8,9,P.ink);for(let x=5;x<W-14;x+=11){R(c,x,9,9,7,P.glass);R(c,x+1,9,3,2,P.glass2);}
    R(c,W-12,8,8,16,P.ink);R(c,W-11,9,6,14,P.glass);R(c,2,H-12,W-4,3,dark);text3(c,'BUS 01',6,H-12,P.gold2);
  }else if(kind==='truck'){
    boxed(c,1,2,36,H-8,P.white);R(c,2,3,34,3,'#ffffff');R(c,4,8,30,1,P.white2);text3(c,'FARM',9,12,P.green);
    boxed(c,36,8,W-37,H-14,color);R(c,40,10,W-44,6,P.ink);R(c,41,10,W-46,5,P.glass);R(c,37,9,W-39,1,light);
  }else if(kind==='ambulance'){
    boxed(c,1,3,W-2,H-9,P.white);R(c,2,4,W-4,3,'#ffffff');R(c,2,H-12,W-4,3,P.red);R(c,12,9,8,2,P.red);R(c,15,6,2,8,P.red);
    R(c,W-14,8,10,8,P.ink);R(c,W-13,9,8,6,P.glass);R(c,W/2-3,0,6,3,P.ink);R(c,W/2-2,1,4,1,frame%2?P.red:P.blue2);
  }else if(kind==='tractor'){
    boxed(c,2,10,26,12,color);R(c,3,11,24,2,light);R(c,18,0,14,12,P.ink);R(c,19,1,12,10,P.glass);R(c,18,0,14,2,color);R(c,6,4,2,7,P.ink);
  }else if(kind==='scooter'){
    R(c,4,10,16,6,P.ink);R(c,5,11,14,4,color);R(c,17,4,2,8,P.ink);R(c,15,3,6,2,P.ink);R(c,6,4,8,6,P.ink);R(c,7,5,6,4,P.skin??'#efbe92');R(c,6,2,8,3,color);
  }else{
    const pickup=kind==='pickup',roofTop=kind==='van'?3:5;
    boxed(c,1,11,W-2,H-16,color);R(c,2,12,W-4,2,light);R(c,2,H-8,W-4,2,dark);
    const x0=kind==='van'?6:pickup?W-24:10,x1=kind==='van'?W-6:pickup?W-6:W-10;
    R(c,x0-1,roofTop-1,x1-x0+2,13-roofTop,P.ink);R(c,x0,roofTop,x1-x0,3,light);R(c,x0,roofTop+3,x1-x0,11-roofTop-3,P.glassDark);
    R(c,x0+1,roofTop+4,(x1-x0)/2-2,4,P.glass);R(c,x0+(x1-x0)/2+1,roofTop+4,(x1-x0)/2-2,4,P.glass);R(c,x0+2,roofTop+4,2,1,P.glass2);
    if(pickup){R(c,3,8,W-28,4,P.ink);R(c,4,9,W-30,2,dark);R(c,8,5,10,4,P.gold);R(c,20,6,6,3,P.green2);}
    R(c,Math.round(W/2),12,1,H-18,dark);R(c,W-3,13,2,2,P.gold2);R(c,1,13,2,2,P.red);
    if(kind==='taxi'){R(c,W/2-5,roofTop-4,10,4,P.ink);R(c,W/2-4,roofTop-3,8,2,P.gold2);for(let x=4;x<W-4;x+=4)R(c,x,H-10,2,1,P.ink);}
  }
  const wy=H-6,wheels=kind==='bus'?[12,W-16]:kind==='truck'?[10,26,W-12]:kind==='tractor'?[8,W-12]:kind==='scooter'?[5,W-7]:[9,W-13];
  for(const wx of wheels){
    const big=kind==='tractor'&&wx<20;const r=big?6:kind==='scooter'?3:4;
    R(c,wx-r,wy-r+1,r*2+2,r*2,P.ink);R(c,wx-r+1,wy-r,r*2,r*2+2,P.ink);R(c,wx-r+2,wy-r+2,r*2-2,r*2-2,P.flat);R(c,wx-r+3,wy-r+3,r*2-4,r*2-4,P.stone);
    const spot=[[0,-1],[1,0],[0,1],[-1,0]][frame%4];R(c,wx+1+spot[0]*(r-2),wy+1+spot[1]*(r-2),1,1,P.ink);
  }
  return k;
}
const vehicleCache=new Map();
function vehicleSprite(kind,color,frame,flip){
  const key=kind+color+frame+flip;
  if(!vehicleCache.has(key)){let k=vehicleFrame(kind,color,frame);if(flip){const [f,c]=newCanvas(k.width,k.height);c.translate(k.width,0);c.scale(-1,1);c.drawImage(k,0,0);k=f;}vehicleCache.set(key,k);}
  return vehicleCache.get(key);
}

/* ---------- Nội thất ----------
   Mỗi phòng 240x170: tường trên cao 44, sàn bên dưới, cửa ra ở giữa mép dưới. */
const ROOM={W:240,H:170,WALL:44};
const FLOORS={
  planks(c,a,b){for(let y=ROOM.WALL;y<ROOM.H;y+=6){R(c,8,y,224,6,((y/6)%2)?a:b);for(let x=8+((y*7)%30);x<232;x+=30)R(c,x,y,1,6,tone(a,-.2));}},
  checker(c,a,b){for(let y=ROOM.WALL;y<ROOM.H;y+=8)for(let x=8;x<232;x+=8)R(c,x,y,8,8,((x+y)/8)%2?a:b);},
  tiles(c,a,b){R(c,8,ROOM.WALL,224,ROOM.H-ROOM.WALL,a);for(let y=ROOM.WALL;y<ROOM.H;y+=12)R(c,8,y,224,1,b);for(let x=8;x<232;x+=12)R(c,x,ROOM.WALL,1,ROOM.H-ROOM.WALL,b);},
  carpet(c,a,b){R(c,8,ROOM.WALL,224,ROOM.H-ROOM.WALL,a);for(let i=0;i<300;i++)R(c,8+(i*53)%224,ROOM.WALL+(i*31)%(ROOM.H-ROOM.WALL),1,1,b);}
};
const WALLS={
  wood(c,a){R(c,8,8,224,ROOM.WALL-8,a);for(let x=8;x<232;x+=8)R(c,x,8,1,ROOM.WALL-8,tone(a,-.18));R(c,8,ROOM.WALL-4,224,4,tone(a,.25));},
  brick(c,a){brickTexture(c,8,8,224,ROOM.WALL-8,a,tone(a,-.25));R(c,8,ROOM.WALL-4,224,4,P.wood);},
  stripes(c,a,b){for(let x=8;x<232;x+=6)R(c,x,8,6,ROOM.WALL-8,((x-8)/6)%2?a:b);R(c,8,ROOM.WALL-12,224,1,P.ink);R(c,8,ROOM.WALL-11,224,11,P.wood2);},
  plaster(c,a){R(c,8,8,224,ROOM.WALL-8,a);R(c,8,ROOM.WALL-6,224,6,tone(a,-.18));R(c,8,ROOM.WALL-6,224,1,tone(a,.2));},
  tiles(c,a){tileTexture(c,8,8,224,ROOM.WALL-8,a);R(c,8,ROOM.WALL-5,224,5,tone(a,-.2));},
  dark(c,a){R(c,8,8,224,ROOM.WALL-8,a);for(let x=12;x<232;x+=18)R(c,x,10,2,ROOM.WALL-14,tone(a,.12));R(c,8,ROOM.WALL-3,224,3,P.neon);}
};
/* Đồ nội thất vẽ từ góc trên trái. */
const FURNITURE={
  window(c,x,y){windowAt(c,x,y,28,20,P.wood2);},
  painting(c,x,y,col=P.teal){boxed(c,x,y,18,14,P.gold);R(c,x+2,y+2,14,10,col);R(c,x+3,y+8,12,3,P.green2);blob(c,x+12,y+5,2,P.gold2);},
  clock(c,x,y){blob(c,x+6,y+6,7,P.ink);blob(c,x+6,y+6,6,P.cream);R(c,x+6,y+2,1,4,P.ink);R(c,x+6,y+6,3,1,P.ink);},
  board(c,x,y,txt='ABC'){boxed(c,x,y,52,26,'#2b3a2f');R(c,x-2,y+24,56,3,P.wood);text3(c,txt,x+5,y+5,P.cream);for(let i=0;i<2;i++)R(c,x+5,y+13+i*5,30+i*8,1,P.cream2);},
  menu(c,x,y){boxed(c,x,y,40,28,'#2b3a2f');text3(c,'MENU',x+12,y+4,P.cream);for(let i=0;i<3;i++){R(c,x+5,y+13+i*5,18,1,P.cream2);R(c,x+28,y+13+i*5,6,1,P.gold2);}},
  shelf(c,x,y,cols=[P.white,P.red,P.teal2,P.gold2]){R(c,x,y+6,54,3,P.ink);R(c,x+1,y+6,52,2,P.wood2);for(let i=0;i<7;i++){R(c,x+2+i*7,y,5,6,P.ink);R(c,x+3+i*7,y+1,3,4,cols[i%cols.length]);}},
  bookcase(c,x,y){boxed(c,x,y,30,40,P.wood);for(let s=0;s<4;s++){R(c,x+2,y+3+s*9,26,8,P.wood3);for(let b=0;b<6;b++)R(c,x+3+b*4,y+4+s*9,3,7,[P.red,P.blue,P.gold,P.green,P.pink,P.teal][(b+s)%6]);}},
  counter(c,x,y,w=90,col=P.wood){R(c,x,y,w,22,P.ink);R(c,x+1,y+1,w-2,20,col);R(c,x+1,y+1,w-2,5,tone(col,.3));R(c,x+1,y+19,w-2,2,tone(col,-.3));},
  register(c,x,y){R(c,x,y,14,10,P.ink);R(c,x+1,y+1,12,8,P.flat2);R(c,x+3,y+2,8,3,P.neon2);},
  espresso(c,x,y){R(c,x,y,16,12,P.ink);R(c,x+1,y+1,14,10,P.stone);R(c,x+3,y+3,4,3,P.ink);R(c,x+10,y+3,3,6,P.ink);},
  display(c,x,y,goods=[P.pink,P.gold,P.cream,P.red]){R(c,x,y,32,12,P.ink);R(c,x+1,y+1,30,10,P.glass2);for(let i=0;i<4;i++)R(c,x+3+i*7,y+5,5,4,goods[i%goods.length]);},
  table(c,x,y,col=P.white){R(c,x-1,y,20,12,P.ink);R(c,x,y-1,18,12,P.ink);R(c,x+1,y,16,9,col);R(c,x+1,y,16,2,tone(col,.3));R(c,x+4,y+3,4,3,P.cream);R(c,x+11,y+4,2,2,P.wood);},
  chair(c,x,y,col=P.roof){R(c,x,y,8,8,P.ink);R(c,x+1,y+1,6,6,col);R(c,x+1,y+1,6,2,tone(col,.25));},
  plant(c,x,y){R(c,x+3,y+10,9,8,P.ink);R(c,x+4,y+11,7,6,P.roof2);R(c,x,y,15,12,P.ink);R(c,x+1,y+1,4,4,P.leaf);R(c,x+6,y+1,4,4,P.green2);R(c,x+10,y+3,4,4,P.leaf);R(c,x+2,y+5,4,4,P.green);R(c,x+7,y+6,4,4,P.leaf);},
  rug(c,x,y,w=40,h=12,col=P.red){R(c,x,y,w,h,P.ink);R(c,x+1,y+1,w-2,h-2,col);for(let i=x+3;i<x+w-3;i+=4)R(c,i,y+3,2,h-6,P.gold);},
  bed(c,x,y,col=P.green2){boxed(c,x,y,34,46,P.wood);R(c,x+2,y+2,30,10,P.white);R(c,x+2,y+14,30,30,col);R(c,x+2,y+14,30,2,tone(col,.3));},
  fireplace(c,x,y){R(c,x,y,40,30,P.ink);R(c,x+1,y+1,38,29,P.stone);for(let i=0;i<38;i+=6)R(c,x+1+i,y+1,1,29,P.stone2);R(c,x+10,y+12,20,18,P.ink);R(c,x+12,y+16,16,12,P.gold);R(c,x+15,y+19,10,8,P.neon);R(c,x-2,y,44,4,P.wood);},
  sofa(c,x,y,col=P.teal){R(c,x,y,50,22,P.ink);R(c,x+1,y+1,48,8,tone(col,-.15));R(c,x+1,y+9,48,12,col);R(c,x+1,y+9,6,12,tone(col,-.25));R(c,x+43,y+9,6,12,tone(col,-.25));},
  tv(c,x,y){R(c,x,y,36,22,P.ink);R(c,x+2,y+2,32,16,P.glassDark);R(c,x+4,y+4,10,3,P.glass);R(c,x+14,y+22,8,4,P.ink);},
  fridge(c,x,y,col=P.white){boxed(c,x,y,20,34,col);R(c,x+1,y+12,18,1,P.ink);R(c,x+15,y+4,2,6,P.stone2);for(let i=0;i<3;i++)R(c,x+3,y+15+i*6,14,4,[P.red,P.blue2,P.gold][i]);},
  oven(c,x,y){boxed(c,x,y,30,26,P.brick);R(c,x+4,y+8,22,14,P.ink);R(c,x+6,y+10,18,10,P.neon);R(c,x+8,y+14,14,4,P.gold);R(c,x+12,y-8,6,8,P.ink);},
  machine(c,x,y,col=P.purple2){R(c,x,y,18,34,P.ink);R(c,x+1,y+1,16,32,col);R(c,x+3,y+4,12,10,P.glassDark);R(c,x+4,y+5,10,8,P.neon2);R(c,x+4,y+18,3,3,P.red);R(c,x+10,y+18,4,2,P.gold2);},
  hospitalBed(c,x,y){boxed(c,x,y,30,44,P.white2);R(c,x+2,y+2,26,9,'#ffffff');R(c,x+2,y+13,26,29,P.teal2);R(c,x+32,y-4,2,40,P.stone2);R(c,x+34,y-4,10,40,P.glass2);},
  desk(c,x,y,col=P.wood){R(c,x,y,46,20,P.ink);R(c,x+1,y+1,44,18,col);R(c,x+1,y+1,44,4,tone(col,.3));R(c,x+6,y+4,12,8,P.cream);R(c,x+26,y+3,8,10,P.ink);R(c,x+27,y+4,6,6,P.glass);},
  schoolDesk(c,x,y){R(c,x,y,30,12,P.ink);R(c,x+1,y+1,28,10,P.wood2);R(c,x+4,y+3,8,5,P.cream);R(c,x+8,y+14,14,6,P.ink);R(c,x+9,y+15,12,4,P.teal);},
  tank(c,x,y){boxed(c,x,y,40,24,P.sea2);R(c,x+1,y+1,38,4,P.glass2);for(let i=0;i<3;i++)R(c,x+6+i*11,y+10+(i%2)*5,6,3,[P.neon,P.gold2,P.red][i]);},
  vault(c,x,y){blob(c,x+14,y+14,15,P.ink);blob(c,x+14,y+14,14,P.stone);blob(c,x+14,y+14,9,P.stone2);R(c,x+13,y+5,2,18,P.ink);R(c,x+5,y+13,18,2,P.ink);},
  screen(c,x,y){R(c,x,y,120,30,P.ink);R(c,x+2,y+2,116,26,P.glass2);R(c,x+10,y+8,40,10,P.sea2);R(c,x+60,y+6,30,14,P.gold2);},
  seats(c,x,y,col=P.red){for(let r=0;r<2;r++)for(let i=0;i<8;i++){R(c,x+i*14,y+r*16,12,10,P.ink);R(c,x+1+i*14,y+1+r*16,10,8,col);R(c,x+1+i*14,y+1+r*16,10,2,tone(col,.25));}},
  lamp(c,x,y){R(c,x+4,y+8,2,22,P.ink);R(c,x,y,10,9,P.ink);R(c,x+1,y+1,8,7,P.gold2);R(c,x+1,y+30,8,2,P.ink);},
  cat(c,x,y){R(c,x,y+3,14,7,P.ink);R(c,x+1,y+4,12,5,P.gold);R(c,x+10,y,6,7,P.ink);R(c,x+11,y+1,4,5,P.gold);R(c,x+11,y-1,1,2,P.ink);R(c,x+14,y-1,1,2,P.ink);},
  crates(c,x,y){for(const [dx,dy] of [[0,8],[14,8],[7,0]]){R(c,x+dx,y+dy,13,11,P.ink);R(c,x+dx+1,y+dy+1,11,9,P.wood2);R(c,x+dx+1,y+dy+5,11,1,P.wood);}},
  net(c,x,y){for(let i=0;i<40;i+=5){R(c,x+i,y,1,24,P.wood2);}for(let j=0;j<24;j+=5)R(c,x,y+j,40,1,P.wood2);R(c,x+10,y+8,6,4,P.neon);}
};
