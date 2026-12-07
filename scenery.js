/* Làng Mầm's painted sprite atlas. Coordinates are documented in assets/README.md. */
const sceneryAtlas = new Image();
const scenerySprites = {
  oak:0, blossom:1, willow:2, spruce:3,
  vocabulary:4, conversation:5, marketing:6, accounting:7,
  cottage:8, warehouse:9, market:10, well:11
};
const furnitureAtlas=new Image();
const furnitureSprites={vocabulary:0,conversation:1,marketing:2,accounting:3,bookcase:4,potted:5};
const sceneryCell=112;
for(const [atlas,path] of [[sceneryAtlas,'assets/hamlet.webp'],[furnitureAtlas,'assets/furniture.webp']]){
  atlas.onload=()=>{
    if(typeof renderLandscape==='function')renderLandscape();
  };
  atlas.src=path;
}
function drawAtlasSprite(ctx,atlas,columns,index,x,base,width,height) {
  if(!atlas.complete||!atlas.naturalWidth)return false;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(atlas,(index%columns)*sceneryCell,Math.floor(index/columns)*sceneryCell,
    sceneryCell,sceneryCell,Math.round(x-width/2),Math.round(base-height),width,height);
  ctx.restore();
  return true;
}
function drawScenerySprite(ctx,type,x,base,width,height) {
  return drawAtlasSprite(ctx,sceneryAtlas,4,scenerySprites[type],x,base,width,height);
}
function drawFurniture(ctx,type,x,base,width,height) {
  return drawAtlasSprite(ctx,furnitureAtlas,3,furnitureSprites[type],x,base,width,height);
}
function artMix(a,b,weight) {
  const first=parseInt(a.slice(1),16),second=parseInt(b.slice(1),16);
  const channel=shift=>Math.round(((first>>shift)&255)*(1-weight)+((second>>shift)&255)*weight);
  return '#'+((channel(16)<<16)|(channel(8)<<8)|channel(0)).toString(16).padStart(6,'0');
}
function paintTurf(r,pick,width,height,colors,theme) {
  const earth=theme==='pastel'?'#9DB585':artMix(colors.mint,colors.ink,.15);
  const shade=theme==='pastel'?'#687E5E':artMix(colors.mint,colors.ink,.48);
  const light=theme==='pastel'?'#D2D09A':artMix(earth,colors.cream,.45);
  const tones=[artMix(earth,shade,.18),earth,artMix(earth,light,.23),artMix(earth,light,.37)];
  r(-worldOrigin.x,-worldOrigin.y,width,height,earth);
  for(let iy=0;iy<height;iy+=3) {
    for(let ix=0;ix<width;ix+=4) {
      const moss=Math.sin(ix*.036+Math.sin(iy*.021)*2)+Math.cos(iy*.037+ix*.013);
      const tone=Math.max(0,Math.min(3,1+Math.round(moss*.7)+(pick(6)===0?1:0)));
      r(ix-worldOrigin.x,iy-worldOrigin.y,4,3,tones[tone]);
    }
  }
  for(let i=0;i<1480;i++) {
    const x=pick(width)-worldOrigin.x,y=pick(height)-worldOrigin.y;
    const tuft=pick(11)===0;
    r(x,y,1+pick(3),1,pick(3)===0?light:tones[0]);
    if(tuft){r(x+1,y-2,1,2,shade);r(x-1,y-1,1,2,tones[0]);r(x+2,y,2,1,light);}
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
  r(x,y+3,11,7,'#493B3C');r(x+1,y+4,9,5,'#A47355');
  r(x+1,y+1,9,4,'#643F3B');r(x+2,y,7,4,fruit);
  r(x+3,y,2,1,'#F4C582');r(x+6,y+1,1,1,'#F4C582');
  r(x+2,y+6,7,1,'#D4A77B');r(x+2,y+8,7,1,'#764D47');
}
function paintLantern(r,x,y) {
  r(x-4,y+8,11,3,'#617759');r(x,y,2,10,'#654C53');
  r(x+1,y,1,7,'#BF986F');r(x-3,y-4,8,2,'#553F50');
  r(x-2,y-2,6,5,'#543E4B');r(x-1,y-1,4,3,'#EDAD64');r(x,y,2,2,'#FFE3A0');
}
function paintFlowerClump(r,x,y,color) {
  r(x-6,y+3,15,3,'#778660');
  for(const [dx,dy,h] of [[-5,-2,5],[-2,-4,8],[1,-1,5],[4,-3,7],[7,0,4]]){
    r(x+dx,y+dy,1,h,'#4D6C51');r(x+dx-1,y+dy+3,3,1,'#789355');
    r(x+dx-1,y+dy,3,2,color);r(x+dx,y+dy-1,1,1,'#E8D3A2');r(x+dx,y+dy+1,1,1,'#AB735F');
  }
}
function paintStone(r,x,y,size) {
  r(x-2,y+size-1,size+5,3,'#72816A');
  r(x,y,size-1,size,'#68706B');r(x-1,y+2,size+1,size-2,'#777D70');
  r(x+1,y+1,size-3,size-3,'#A2A28B');r(x+2,y+1,size-4,1,'#C1BEA0');
  r(x+size-3,y+size-3,2,2,'#808B69');
}
function paintInteriorWall(r,house,colors,period) {
  const beam='#806373';
  for(let x=66;x<261;x+=19){
    r(x,41,1,29,'#C1A0A5');
    r(x+1,42,1,28,artMix(house.wall,colors.paper,.5));
  }
  r(63,39,200,2,'#9C7A79');
  r(63,70,200,2,'#CBA290');r(63,74,200,2,beam);
  for(const x of [67,251]){
    r(x,43,3,27,beam);r(x+1,43,1,24,'#C79882');
  }
  const glass=period==='night'?'#70608F':artMix(colors.stream,'#4D98A6',.3);
  for(const x of [83,211]){
    r(x-1,44,31,24,'#684D5C');
    r(x,45,29,22,'#A17670');
    r(x+2,47,25,17,glass);
    r(x+3,48,8,2,period==='night'?'#A78CA8':'#DAF0D9');
    r(x+4,51,1,7,'#BBCCD2');
    r(x+14,47,1,17,'#DEC5AB');
    r(x+2,55,25,1,'#DEC5AB');
    r(x-2,64,33,3,'#C6957C');r(x-1,67,31,1,'#72505E');
    for(const t of [x+4,x+22]){r(t,62,4,4,'#A76A69');r(t,61,4,2,'#899977');}
  }
}
function paintDeskDetails(r,id,x,y,rug,index) {
  const edge='#684D56',wood='#AF7E67',upper='#D9AA85';
  r(x-20,y-20,40,18,edge);r(x-18,y-19,36,13,upper);
  r(x-17,y-18,33,1,'#F1C698');r(x-18,y-8,36,2,wood);
  r(x-18,y-6,36,3,'#9C6D62');
  for(let col=0;col<5;col++){
    r(x-15+col*6,y-16+col%2,4,1,'#C39275');
    r(x-14+col*6,y-10-col%3,2,1,'#BD886C');
  }
  for(const dx of [-16,13]){r(x+dx,y-4,4,6,edge);r(x+dx+1,y-4,1,5,wood);}
  if(id==='vocabulary'){
    r(x-10,y-16,12,8,edge);r(x-9,y-15,10,6,index===0?'#73907A':index===1?'#BB7F86':'#887BA9');
    r(x-7,y-14,1,4,'#F2D7AB');r(x+4,y-15,10,6,'#F5E3BD');r(x+8,y-15,1,6,'#AF9586');
  }else if(id==='conversation'){
    r(x-10,y-15,10,6,'#F8F0D9');r(x-9,y-15,4,2,'#C68999');
    r(x+4,y-16,5,6,'#754E59');r(x+5,y-16,4,5,'#E0B1B7');r(x+5,y-16,3,1,'#724F54');r(x+9,y-14,2,2,'#F3D3CA');
  }else if(id==='marketing'){
    r(x-12,y-16,11,7,'#654C5D');r(x-11,y-15,9,5,'#F2D1A0');
    r(x-10,y-14,3,3,'#A9B17E');r(x-6,y-13,2,2,'#C98476');
    r(x+3,y-15,10,6,'#F8EDCF');
    for(let k=0;k<3;k++)r(x+4+k*3,y-10-k,2,1+k,'#A66778');
  }else{
    r(x-11,y-16,10,7,'#F7EBC9');r(x-7,y-16,1,7,'#AC9690');
    for(let k=0;k<3;k++)r(x-10,y-15+k*2,3,1,'#AF937F');
    r(x+4,y-16,8,7,'#766780');r(x+5,y-15,6,2,'#A5B8A3');
    for(let k=0;k<3;k++)r(x+5+k*2,y-11,1,1,'#E3CBAD');
  }
  r(x-8,y+8,16,10,'#694D5D');r(x-7,y+9,14,5,rug);
  r(x-6,y+10,12,1,'#F6E0BB');r(x-6,y+15,2,4,edge);r(x+4,y+15,2,4,edge);
}
function paintFarmBeds(r) {
  const yPost=130;
  r(57,141,49,31,'#84906C');
  r(60,143,45,27,'#C9BA8D');
  for(let row=0;row<2;row++)for(let col=0;col<2;col++){
    const x=64+col*19,y=145+row*12;
    r(x,y,16,11,'#66504D');r(x+1,y+1,14,8,'#916949');
    r(x+2,y+2,11,2,'#B98559');r(x+3,y+4,10,1,'#D19864');
    r(x+2,y+6,12,1,'#754D43');r(x+2,y+8,9,1,'#C18B60');
    for(const dx of [4,10]){
      r(x+dx,y+4,1,4,'#49674D');r(x+dx-1,y+3,3,2,'#8EA35D');r(x+dx,y+2,2,1,'#BDD079');
    }
    r(x+2,y+9,12,1,'#80584B');
  }
  for(const y of [133,138]){
    r(55,y,61,3,'#785448');r(55,y,61,1,'#D1A270');
    for(let x=57;x<114;x+=6)r(x,y+1,2,1,'#A77353');
  }
  for(let x=57;x<117;x+=9){
    r(x,yPost,4,13,'#634C4A');r(x+1,yPost+1,2,10,'#B4875C');
    r(x+1,yPost,2,1,'#E2B985');r(x+2,yPost+4,1,1,'#72554A');
  }
}
