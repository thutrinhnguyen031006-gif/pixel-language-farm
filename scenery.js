/* Cây, nhà, luống rau và nội thất được đồng bộ với phong cách Concept Pixel City & Farm */
function drawScenerySprite(ctx,type,x,base,width,height) {
  return paintKitSprite(type,ctx,x,base,width,height);
}
function drawFurniture(ctx,type,x,base,width,height) {
  return kitFurniture(ctx,type,x,base,width,height);
}
function artMix(a,b,weight) {
  const first=parseInt(a.slice(1),16),second=parseInt(b.slice(1),16);
  const channel=shift=>Math.round(((first>>shift)&255)*(1-weight)+((second>>shift)&255)*weight);
  return '#'+((channel(16)<<16)|(channel(8)<<8)|channel(0)).toString(16).padStart(6,'0');
}

/* Cỏ đồng quê ấm áp, tươi sáng như nền Farm trong Concept */
function paintTurf(r,pick,width,height) {
  const grass='#7ec45a',alt='#77bd53',tuft='#5fa343',light='#a6e079';
  r(-worldOrigin.x,-worldOrigin.y,width,height,grass);
  for(let iy=0;iy<height;iy+=16)for(let ix=0;ix<width;ix+=16){
    if(((ix+iy)/16)%2===0)r(ix-worldOrigin.x,iy-worldOrigin.y,16,16,alt);
  }
  for(let i=0;i<420;i++){
    const x=pick(width)-worldOrigin.x,y=pick(height)-worldOrigin.y;
    r(x,y,1,2,tuft);r(x+2,y-1,1,3,tuft);r(x+1,y,1,1,light);
    if(pick(5)===0){r(x+5,y+1,2,2,pick(2)?'#fff3a8':'#ffb9d9');}
  }
}

function textureSurface(ctx,r,pick,base,ink,light,kind,samples=900) {
  const {width,height}=ctx.canvas;
  const pixels=ctx.getImageData(0,0,width,height).data;
  const value=parseInt(base.slice(1),16),red=value>>16,green=(value>>8)&255,blue=value&255;
  for(let i=0;i<samples;i++){
    const x=pick(width-5),y=pick(height-2);
    const index=(y*width+x)*4;
    if(pixels[index]!==red||pixels[index+1]!==green||pixels[index+2]!==blue)continue;
    const dx=x-worldOrigin.x,dy=y-worldOrigin.y;
    if(kind==='water'){
      r(dx,dy,2+pick(6),1,i%6===0?light:ink);
      if(i%7===0)r(dx+1,dy+2,3,1,light);
    }else{
      r(dx,dy,1+pick(3),1,i%4===0?ink:light);
      if(i%6===0)r(dx+1,dy+1,2,1,ink);
    }
  }
}

function paintCrate(r,x,y,fruit) {
  r(x,y+3,11,7,'#3d2616');r(x+1,y+4,9,5,'#c48141');
  r(x+1,y+1,9,4,'#7d491e');r(x+2,y,7,4,fruit);
  r(x+3,y,2,1,'#fff6cc');r(x+6,y+1,1,1,'#fff6cc');
  r(x+2,y+6,7,1,'#e8b074');r(x+2,y+8,7,1,'#7d491e');
}

function paintLantern(r,x,y) {
  r(x-4,y+8,11,3,'#3d261628');r(x,y,2,10,'#3d2616');
  r(x+1,y,1,7,'#7d491e');r(x-3,y-4,8,2,'#3d2616');
  r(x-2,y-2,6,5,'#3d2616');r(x-1,y-1,4,3,'#f5c84c');r(x,y,2,2,'#fff8d6');
}

function paintFlowerClump(r,x,y,color) {
  r(x-6,y+3,15,3,'#5fa343');
  for(const [dx,dy,h] of [[-5,-2,5],[-2,-4,8],[1,-1,5],[4,-3,7],[7,0,4]]){
    r(x+dx,y+dy,1,h,'#45873e');r(x+dx-1,y+dy+3,3,1,'#76bf63');
    r(x+dx-1,y+dy,3,2,color);r(x+dx,y+dy-1,1,1,'#fffcf5');r(x+dx,y+dy+1,1,1,'#d9875f');
  }
}

function paintStone(r,x,y,size) {
  r(x-2,y+size-1,size+5,3,'#5fa343');
  r(x,y,size-1,size,'#8f887e');r(x-1,y+2,size+1,size-2,'#a69f95');
  r(x+1,y+1,size-3,size-3,'#c2bbb0');r(x+2,y+1,size-4,1,'#e6e1d8');
  r(x+size-3,y+size-3,2,2,'#8f887e');
}

function paintInteriorWall(r,house,colors,period) {
  const beam='#7d491e';
  for(let x=66;x<261;x+=19){
    r(x,41,1,29,'#c48141');
    r(x+1,42,1,28,artMix(house.wall,colors.paper,.5));
  }
  r(63,39,200,2,'#8c582c');
  r(63,70,200,2,'#d99b52');r(63,74,200,2,beam);
  for(const x of [67,251]){
    r(x,43,3,27,beam);r(x+1,43,1,24,'#e8b074');
  }
  const glass=period==='night'?'#4a5a82':artMix(colors.stream,'#65b8d9',.3);
  for(const x of [83,211]){
    r(x-1,44,31,24,'#3d2616');
    r(x,45,29,22,'#c48141');
    r(x+2,47,25,17,glass);
    r(x+3,48,8,2,period==='night'?'#8a9bc4':'#e8fbff');
    r(x+4,51,1,7,'#ffffff');
    r(x+14,47,1,17,'#fcf2dc');
    r(x+2,55,25,1,'#fcf2dc');
    r(x-2,64,33,3,'#d99b52');r(x-1,67,31,1,'#5e3719');
    for(const t of [x+4,x+22]){r(t,62,4,4,'#d96448');r(t,61,4,2,'#76bf63');}
  }
}

function paintDeskDetails(r,id,x,y,rug,index) {
  const edge='#3d2616',wood='#c48141',upper='#e8b074';
  r(x-20,y-20,40,18,edge);r(x-18,y-19,36,13,upper);
  r(x-17,y-18,33,1,'#fae0be');r(x-18,y-8,36,2,wood);
  r(x-18,y-6,36,3,'#8c582c');
  for(let col=0;col<5;col++){
    r(x-15+col*6,y-16+col%2,4,1,'#c48141');
    r(x-14+col*6,y-10-col%3,2,1,'#a86c36');
  }
  for(const dx of [-16,13]){r(x+dx,y-4,4,6,edge);r(x+dx+1,y-4,1,5,wood);}
  if(id==='vocabulary'){
    r(x-10,y-16,12,8,edge);r(x-9,y-15,10,6,index===0?'#68b856':index===1?'#e0645a':'#659fd9');
    r(x-7,y-14,1,4,'#fffcf5');r(x+4,y-15,10,6,'#fcf2dc');r(x+8,y-15,1,6,'#8c582c');
  }else if(id==='conversation'){
    r(x-10,y-15,10,6,'#fffcf5');r(x-9,y-15,4,2,'#ef8fb4');
    r(x+4,y-16,5,6,'#7d491e');r(x+5,y-16,4,5,'#f5a8c6');r(x+5,y-16,3,1,'#7d491e');r(x+9,y-14,2,2,'#ffd9e8');
  }else if(id==='marketing'){
    r(x-12,y-16,11,7,'#3d2616');r(x-11,y-15,9,5,'#f5c84c');
    r(x-10,y-14,3,3,'#76bf63');r(x-6,y-13,2,2,'#e0645a');
    r(x+3,y-15,10,6,'#fffcf5');
    for(let k=0;k<3;k++)r(x+4+k*3,y-10-k,2,1+k,'#d96448');
  }else{
    r(x-11,y-16,10,7,'#fcf2dc');r(x-7,y-16,1,7,'#8c582c');
    for(let k=0;k<3;k++)r(x-10,y-15+k*2,3,1,'#8c582c');
    r(x+4,y-16,8,7,'#4a75ab');r(x+5,y-15,6,2,'#96dcf0');
    for(let k=0;k<3;k++)r(x+5+k*2,y-11,1,1,'#fcf2dc');
  }
  r(x-8,y+8,16,10,'#3d2616');r(x-7,y+9,14,5,rug);
  r(x-6,y+10,12,1,'#fffcf5');r(x-6,y+15,2,4,edge);r(x+4,y+15,2,4,edge);
}

/* Luống rau củ chi tiết (Cà rốt, Cà chua, Bắp cải) & hàng rào gỗ như góc trái Concept */
function paintFarmBeds(r) {
  const yPost=130;
  r(57,141,49,31,'#5fa343');
  r(60,143,45,27,'#e8d5b5');
  for(let row=0;row<2;row++)for(let col=0;col<2;col++){
    const x=64+col*19,y=145+row*12;
    r(x,y,16,11,'#3d2616');r(x+1,y+1,14,8,'#9e5e36');
    r(x+2,y+2,11,2,'#c48141');r(x+3,y+4,10,1,'#d99b52');
    r(x+2,y+6,12,1,'#7d491e');r(x+2,y+8,9,1,'#c48141');
    for(const dx of [4,10]){
      if(row===0&&col===0){
        // Cà rốt (Carrot)
        r(x+dx,y+2,1,2,'#45873e');r(x+dx-1,y+3,3,1,'#76bf63');
        r(x+dx-1,y+4,3,3,'#f08232');r(x+dx,y+7,1,2,'#d96448');
      }else if(row===0&&col===1){
        // Cà chua (Tomato)
        r(x+dx,y+2,1,6,'#45873e');r(x+dx-1,y+3,3,2,'#76bf63');
        r(x+dx-1,y+4,2,2,'#e0645a');r(x+dx+1,y+6,2,2,'#e0645a');
      }else{
        // Bắp cải (Cabbage)
        r(x+dx-1,y+3,4,4,'#45873e');r(x+dx,y+4,3,3,'#a6e079');r(x+dx+1,y+5,1,1,'#e8fbff');
      }
    }
    r(x+2,y+9,12,1,'#7d491e');
  }
  // Hàng rào gỗ bao quanh vườn
  for(const y of [133,138]){
    r(55,y,61,3,'#3d2616');r(55,y,61,1,'#e8b074');
    for(let x=57;x<114;x+=6)r(x,y+1,2,1,'#c48141');
  }
  for(let x=57;x<117;x+=9){
    r(x,yPost,4,13,'#3d2616');r(x+1,yPost+1,2,10,'#c48141');
    r(x+1,yPost,2,1,'#f6cf9b');r(x+2,yPost+4,1,1,'#7d491e');
  }
}
